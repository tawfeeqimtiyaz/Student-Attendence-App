"""PresenceHub RAG service — FastAPI entry point.

Endpoints (called by the Node API, never directly by browsers):
    GET    /health                 service + model configuration status
    POST   /documents              index one study material (text and/or file)
    DELETE /documents/{id}         remove a material from the index
    POST   /chat                   study-assistant answer (LangGraph chat graph)
    POST   /review                 assignment evaluation (LangGraph review graph)
    POST   /sync                   rebuild the index from the PresenceHub API (see sync.py)
"""

from __future__ import annotations

import hmac
import logging
import os
from contextlib import asynccontextmanager
from functools import cached_property

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from pydantic import BaseModel, Field

from .config import Settings, get_settings
from .graphs.chat_graph import build_chat_graph, run_chat
from .graphs.review_graph import build_review_graph, run_review
from .ingest import MaterialMeta, UnsupportedFile, build_chunks, extract_text
from .providers import ProviderNotConfigured, Providers
from .sync import KnowledgeSync
from .vectorstore import KnowledgeStore

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("rag")


class HistoryTurn(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    course_id: str
    course_code: str
    course_name: str
    module_id: str | None = None
    module_title: str | None = None
    section_ids: list[str] | None = None
    history: list[HistoryTurn] = Field(default_factory=list)


class Runtime:
    """Lazily-built providers, store and compiled graphs (one per process)."""

    def __init__(self, settings: Settings, providers: Providers | None = None) -> None:
        self.settings = settings
        self.providers = providers or Providers(settings)

    @cached_property
    def store(self) -> KnowledgeStore:
        return KnowledgeStore(self.providers.embeddings, self.settings.chroma_dir, self.settings.chroma_collection)

    @cached_property
    def chat_graph(self):
        return build_chat_graph(self.providers, self.store, k=self.settings.retrieval_k)

    @cached_property
    def review_graph(self):
        return build_review_graph(self.providers, self.store)

    @cached_property
    def sync(self) -> KnowledgeSync:
        return KnowledgeSync(self.settings)

    def rebuild_if_empty(self) -> bool:
        """Start a background rebuild when the index is empty (e.g. after a Space restart)."""
        if not (self.sync.configured and self.providers.embeddings_configured):
            return False
        try:
            if self.store.count() > 0:
                return False
        except Exception:  # noqa: BLE001
            log.exception("Could not read the vector store")
            return False
        log.info("The knowledge base is empty — rebuilding it from the PresenceHub API")
        return self.sync.start()


def create_app(runtime: Runtime | None = None) -> FastAPI:
    runtime = runtime or Runtime(get_settings())
    docs = runtime.settings.docs_enabled

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        runtime.rebuild_if_empty()
        yield

    app = FastAPI(
        title="PresenceHub RAG service",
        version="1.0.0",
        lifespan=lifespan,
        docs_url="/docs" if docs else None,
        redoc_url="/redoc" if docs else None,
        openapi_url="/openapi.json" if docs else None,
    )
    app.state.runtime = runtime

    def rt() -> Runtime:
        return app.state.runtime

    def require_token(x_service_token: str | None = Header(default=None)) -> None:
        settings = rt().settings
        expected = settings.service_token
        if not expected and settings.space_id:
            # A public Space without a token would let anyone spend the API quota.
            raise HTTPException(status_code=503, detail="RAG_SERVICE_TOKEN must be set as a Space secret")
        if expected and not hmac.compare_digest(x_service_token or "", expected):
            raise HTTPException(status_code=401, detail="Invalid service token")

    def guard(fn):
        """Map configuration and model errors to clear HTTP errors."""
        try:
            return fn()
        except ProviderNotConfigured as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        except UnsupportedFile as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except HTTPException:
            raise
        except Exception as exc:  # noqa: BLE001
            log.exception("Request failed")
            raise HTTPException(status_code=502, detail=f"The AI service failed: {type(exc).__name__}") from exc

    async def read_upload(file: UploadFile | None) -> tuple[str, bytes] | None:
        if file is None or not file.filename:
            return None
        data = await file.read()
        if len(data) > rt().settings.max_upload_mb * 1024 * 1024:
            raise HTTPException(status_code=413, detail="File is too large")
        return file.filename, data

    # ---------------- Health ----------------

    @app.get("/")
    def root() -> dict:
        return {"service": "PresenceHub RAG service", "status": "ok", "health": "/health"}

    @app.get("/health")
    def health() -> dict:
        runtime = rt()
        chunks = None
        if runtime.providers.embeddings_configured:
            try:
                chunks = runtime.store.count()
            except Exception:  # noqa: BLE001
                chunks = None
        return {
            "status": "ok",
            "llm_configured": runtime.providers.llm_configured,
            "embeddings_configured": runtime.providers.embeddings_configured,
            "chunks": chunks,
            "llm_model": runtime.settings.groq_model,
            "embedding_model": runtime.settings.nvidia_embed_model,
            "vector_stores": ["chroma", "faiss"],
            "sync": runtime.sync.status(),
        }

    # ---------------- Indexing ----------------

    @app.post("/documents", dependencies=[Depends(require_token)])
    async def index_document(
        material_id: str = Form(...),
        course_id: str = Form(...),
        course_code: str = Form(...),
        course_name: str = Form(...),
        title: str = Form(...),
        material_type: str = Form("NOTES"),
        module_id: str = Form(""),
        module_number: int = Form(0),
        module_title: str = Form(""),
        section_id: str = Form(""),
        content: str = Form(""),
        file: UploadFile | None = File(default=None),
    ) -> dict:
        upload = await read_upload(file)

        def work() -> dict:
            text = content or ""
            if upload:
                extracted = extract_text(*upload)
                text = f"{text}\n\n{extracted}" if text else extracted
            if not text.strip():
                raise HTTPException(status_code=422, detail="No readable text found in this material")
            meta = MaterialMeta(
                material_id=material_id,
                course_id=course_id,
                course_code=course_code,
                course_name=course_name,
                title=title,
                material_type=material_type,
                module_id=module_id,
                module_number=module_number,
                module_title=module_title,
                section_id=section_id,
            )
            chunks = build_chunks(meta, text, rt().settings.chunk_size, rt().settings.chunk_overlap)
            count = rt().store.upsert_material(material_id, course_id, chunks)
            log.info("Indexed material %s (%s) — %d chunks", material_id, title, count)
            return {"material_id": material_id, "chunks": count}

        return guard(work)

    @app.delete("/documents/{material_id}", dependencies=[Depends(require_token)])
    def delete_document(material_id: str) -> dict:
        return guard(lambda: {"deleted": rt().store.delete_material(material_id)})

    # ---------------- Rebuild from the PresenceHub API ----------------

    @app.post("/sync", dependencies=[Depends(require_token)])
    def sync() -> dict:
        runtime = rt()
        if not runtime.sync.configured:
            raise HTTPException(status_code=409, detail="PRESENCEHUB_API_URL is not configured for this service")
        if not runtime.providers.embeddings_configured:
            raise HTTPException(status_code=503, detail="NVIDIA_API_KEY is not configured")
        started = runtime.sync.start()
        return {"started": started, **runtime.sync.status()}

    # ---------------- Chat ----------------

    @app.post("/chat", dependencies=[Depends(require_token)])
    def chat(req: ChatRequest) -> dict:
        payload = req.model_dump()
        payload["history"] = [t.model_dump() for t in req.history]
        return guard(lambda: run_chat(rt().chat_graph, payload))

    # ---------------- Assignment review ----------------

    @app.post("/review", dependencies=[Depends(require_token)])
    async def review(
        course_id: str = Form(...),
        course_name: str = Form(...),
        assignment_title: str = Form(...),
        assignment_description: str = Form(...),
        max_marks: int = Form(...),
        module_title: str = Form(""),
        instructions: str = Form(""),
        submission_text: str = Form(""),
        file: UploadFile | None = File(default=None),
    ) -> dict:
        upload = await read_upload(file)

        def work() -> dict:
            text = submission_text or ""
            if upload:
                extracted = extract_text(*upload)
                text = f"{text}\n\n{extracted}" if text else extracted
            payload = {
                "course_id": course_id,
                "course_name": course_name,
                "module_title": module_title or None,
                "assignment_title": assignment_title,
                "assignment_description": assignment_description,
                "instructions": instructions or None,
                "max_marks": max_marks,
                "submission_text": text,
            }
            return run_review(rt().review_graph, payload, model_name=rt().settings.groq_model)

        return guard(work)

    return app


app = create_app()

if __name__ == "__main__":  # pragma: no cover
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=int(os.environ.get("PORT", "8001")), reload=False)
