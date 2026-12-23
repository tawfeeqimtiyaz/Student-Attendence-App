"""Self-rebuild of the knowledge base.

Free hosts such as Hugging Face Spaces wipe the disk on every restart, so the
Chroma index starts empty. The study materials themselves live in PostgreSQL
behind the PresenceHub API, so the service asks the API to re-send them:

    RAG service ──POST /api/v1/internal/knowledge-base/sync {cursor, limit}──▶ API
    API ──POST /documents (one per material in the batch)──▶ RAG service

Small batches keep every API call well inside serverless time limits. The loop
retries with backoff (the API may be cold-starting or not configured yet) and
gives up after ``sync_max_wait_s``.
"""

from __future__ import annotations

import logging
import threading
import time
from datetime import datetime, timezone
from typing import Callable

import httpx

from .config import Settings

log = logging.getLogger("rag.sync")

SYNC_PATH = "/api/v1/internal/knowledge-base/sync"


class KnowledgeSync:
    def __init__(
        self,
        settings: Settings,
        transport: httpx.BaseTransport | None = None,
        sleep: Callable[[float], None] = time.sleep,
    ) -> None:
        self.settings = settings
        self._transport = transport
        self._sleep = sleep
        self._lock = threading.Lock()
        self._thread: threading.Thread | None = None
        self._reset("idle")

    # ---------------- State ----------------

    def _reset(self, state: str) -> None:
        self.state = state  # idle | running | done | failed
        self.processed = 0
        self.indexed = 0
        self.failed = 0
        self.total: int | None = None
        self.error: str | None = None
        self.started_at: str | None = None
        self.finished_at: str | None = None

    @property
    def configured(self) -> bool:
        return bool(self.settings.presencehub_api_url and self.settings.service_token)

    @property
    def running(self) -> bool:
        return self.state == "running"

    def status(self) -> dict:
        return {
            "configured": self.configured,
            "state": self.state,
            "processed": self.processed,
            "indexed": self.indexed,
            "failed": self.failed,
            "total": self.total,
            "error": self.error,
            "started_at": self.started_at,
            "finished_at": self.finished_at,
        }

    # ---------------- Control ----------------

    def start(self) -> bool:
        """Start a full rebuild in the background. Returns False if one is already running."""
        with self._lock:
            if not self.configured or self.running:
                return False
            self._reset("running")
            self.started_at = _now()
            self._thread = threading.Thread(target=self.run, name="knowledge-sync", daemon=True)
            self._thread.start()
            return True

    def run(self) -> None:
        """Pull every batch from the API. Safe to call directly (tests do)."""
        if self.state != "running":
            self._reset("running")
            self.started_at = _now()
        url = self.settings.presencehub_api_url.rstrip("/") + SYNC_PATH
        headers = {"X-Service-Token": self.settings.service_token}
        deadline = time.monotonic() + self.settings.sync_max_wait_s
        cursor: str | None = None
        delay = 5.0
        log.info("Rebuilding the knowledge base from %s", self.settings.presencehub_api_url)
        try:
            with httpx.Client(transport=self._transport, timeout=290.0) as client:
                while True:
                    try:
                        res = client.post(url, json={"cursor": cursor, "limit": self.settings.sync_batch_size}, headers=headers)
                        if res.status_code != 200:
                            raise RuntimeError(f"API answered {res.status_code}: {_detail(res)}")
                        data = res.json()["data"]
                    except Exception as exc:  # noqa: BLE001 — retry everything until the deadline
                        if time.monotonic() + delay > deadline:
                            raise
                        log.warning("Knowledge sync batch failed (%s); retrying in %.0fs", exc, delay)
                        self.error = str(exc)
                        self._sleep(delay)
                        delay = min(delay * 2, 120.0)
                        continue

                    delay = 5.0
                    self.error = None
                    self.processed += int(data.get("processed", 0))
                    self.indexed += int(data.get("indexed", 0))
                    self.failed += int(data.get("failed", 0))
                    self.total = data.get("total", self.total)
                    log.info("Knowledge sync: %s/%s materials processed", self.processed, self.total)
                    cursor = data.get("nextCursor")
                    if not cursor:
                        break
            self.state = "done"
            log.info("Knowledge base rebuilt — %d indexed, %d failed", self.indexed, self.failed)
        except Exception as exc:  # noqa: BLE001
            self.state = "failed"
            self.error = str(exc)
            log.error("Knowledge sync gave up: %s", exc)
        finally:
            self.finished_at = _now()


def _detail(res: httpx.Response) -> str:
    try:
        body = res.json()
        return str(body.get("message") or body.get("detail") or body)[:200]
    except ValueError:
        return res.text[:200]


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")
