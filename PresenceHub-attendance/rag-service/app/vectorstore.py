"""Hybrid knowledge store: Chroma (persistent) + FAISS (in-memory), fused with RRF.

* **Chroma** is the source of truth. It persists every chunk with its
  embedding and metadata, and answers *filtered* similarity queries
  (course + optional module + visible sections) — high precision.
* **FAISS** holds one in-memory index per course, rebuilt from the vectors
  already stored in Chroma (no re-embedding). It runs Max-Marginal-Relevance
  search over the whole course — diverse, cross-module recall.
* Both rankings are merged with Reciprocal Rank Fusion, so a chunk that both
  stores rank highly comes first.
"""

from __future__ import annotations

import logging
import re
import shutil
import threading
from dataclasses import dataclass
from pathlib import Path

from langchain_chroma import Chroma
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings

RRF_K = 60

log = logging.getLogger("rag.store")

_TAG = re.compile(r"<(/?)([A-Za-z!][^<>]*)>")


def _neutralise_markup(text: str) -> str:
    """`<form action="/x">` -> ` form action="/x" ` — same meaning for search, no raw markup."""
    return _TAG.sub(r" \2 ", text)


def _is_safety_refusal(exc: Exception) -> bool:
    message = str(exc).lower()
    return "safety" in message or "content filter" in message


@dataclass
class RetrievedChunk:
    id: str
    document: Document
    score: float  # fused RRF score (higher is better)
    similarity: float | None = None  # cosine similarity from Chroma, when available

    @property
    def metadata(self) -> dict:
        return self.document.metadata


class KnowledgeStore:
    def __init__(self, embeddings: Embeddings, persist_dir: Path, collection: str) -> None:
        self.embeddings = embeddings
        self.persist_dir = Path(persist_dir)
        self.persist_dir.mkdir(parents=True, exist_ok=True)
        self.chroma = Chroma(
            collection_name=collection,
            embedding_function=embeddings,
            persist_directory=str(self.persist_dir),
            collection_metadata={"hnsw:space": "cosine"},
        )
        self._faiss: dict[str, FAISS | None] = {}
        self._lock = threading.RLock()

    # ---------------- Writes ----------------

    def upsert_material(self, material_id: str, course_id: str, chunks: list[Document]) -> int:
        with self._lock:
            self.delete_material(material_id, rebuild=False)
            kept, vectors = self._embed_chunks([c.page_content for c in chunks]) if chunks else ([], [])
            if kept:
                docs = [chunks[i] for i in kept]
                self.chroma._collection.upsert(
                    ids=[f"{material_id}:{d.metadata.get('chunk_index', i)}" for i, d in zip(kept, docs)],
                    embeddings=vectors,
                    documents=[d.page_content for d in docs],
                    metadatas=[d.metadata for d in docs],
                )
            elif chunks:
                raise ValueError("The embedding provider's safety filter refused every part of this material")
            self._faiss.pop(course_id, None)  # rebuilt lazily on next search
            return len(kept)

    def _embed_chunks(self, texts: list[str]) -> tuple[list[int], list[list[float]]]:
        """Embed all chunks in one call. If the provider's safety screening refuses the batch
        (it can misread teaching material such as HTML forms), embed chunk by chunk, retry a
        refused chunk with its markup neutralised, and skip it only if it is still refused.
        The stored text is always the original."""
        try:
            return list(range(len(texts))), self.embeddings.embed_documents(texts)
        except Exception as exc:  # noqa: BLE001
            if not _is_safety_refusal(exc):
                raise
        kept: list[int] = []
        vectors: list[list[float]] = []
        for i, text in enumerate(texts):
            for candidate in dict.fromkeys((text, _neutralise_markup(text))):
                try:
                    vectors.append(self.embeddings.embed_documents([candidate])[0])
                    kept.append(i)
                    break
                except Exception as exc:  # noqa: BLE001
                    if not _is_safety_refusal(exc):
                        raise
            else:
                log.warning("Skipped chunk %d: refused by the embedding provider's safety screening", i)
        return kept, vectors

    def delete_material(self, material_id: str, rebuild: bool = True) -> int:
        with self._lock:
            found = self.chroma.get(where={"material_id": material_id}, include=["metadatas"])
            ids = found.get("ids") or []
            if ids:
                self.chroma.delete(ids=ids)
            if rebuild:
                for meta in found.get("metadatas") or []:
                    self._faiss.pop((meta or {}).get("course_id", ""), None)
            return len(ids)

    def count(self) -> int:
        return self.chroma._collection.count()

    def reset(self) -> None:
        with self._lock:
            self.chroma.reset_collection()
            self._faiss.clear()

    # ---------------- FAISS (per course) ----------------

    def _faiss_for(self, course_id: str) -> FAISS | None:
        with self._lock:
            if course_id in self._faiss:
                return self._faiss[course_id]
            got = self.chroma.get(where={"course_id": course_id}, include=["embeddings", "documents", "metadatas"])
            ids = got.get("ids") or []
            if not ids:
                self._faiss[course_id] = None
                return None
            vectors = [[float(x) for x in vec] for vec in got["embeddings"]]
            index = FAISS.from_embeddings(
                text_embeddings=list(zip(got["documents"], vectors)),
                embedding=self.embeddings,
                metadatas=got["metadatas"],
                ids=ids,
                normalize_L2=True,
            )
            self._faiss[course_id] = index
            return index

    # ---------------- Retrieval ----------------

    @staticmethod
    def _chroma_filter(course_id: str, module_id: str | None, section_ids: list[str] | None) -> dict:
        clauses: list[dict] = [{"course_id": course_id}]
        if module_id:
            clauses.append({"module_id": module_id})
        if section_ids is not None:
            clauses.append({"section_id": {"$in": ["", *section_ids]}})
        return clauses[0] if len(clauses) == 1 else {"$and": clauses}

    def search(
        self,
        query: str,
        course_id: str,
        module_id: str | None = None,
        section_ids: list[str] | None = None,
        k: int = 6,
    ) -> list[RetrievedChunk]:
        query_vector = self.embeddings.embed_query(query)  # embed once, use for both stores
        fused: dict[str, RetrievedChunk] = {}

        def add(rank: int, doc: Document, similarity: float | None = None) -> None:
            meta = doc.metadata
            key = f"{meta.get('material_id')}:{meta.get('chunk_index')}"
            hit = fused.get(key)
            if hit is None:
                hit = fused[key] = RetrievedChunk(id=key, document=doc, score=0.0, similarity=similarity)
            hit.score += 1.0 / (RRF_K + rank)
            if similarity is not None:
                hit.similarity = similarity

        # 1) Chroma — filtered similarity (precision)
        chroma_hits = self.chroma.similarity_search_by_vector_with_relevance_scores(
            query_vector, k=k * 2, filter=self._chroma_filter(course_id, module_id, section_ids)
        )
        for rank, (doc, distance) in enumerate(chroma_hits, 1):
            add(rank, doc, similarity=round(1.0 - float(distance), 4))

        # 2) FAISS — course-wide MMR (diversity / recall)
        index = self._faiss_for(course_id)
        if index is not None:
            allowed = None if section_ids is None else {"", *section_ids}
            faiss_hits = index.max_marginal_relevance_search_by_vector(
                query_vector,
                k=k,
                fetch_k=max(20, k * 4),
                lambda_mult=0.6,
                filter=(lambda md: md.get("section_id", "") in allowed) if allowed is not None else None,
            )
            for rank, doc in enumerate(faiss_hits, 1):
                add(rank, doc)

        ranked = sorted(fused.values(), key=lambda h: h.score, reverse=True)
        return ranked[:k]


def wipe(persist_dir: Path) -> None:
    """Delete all persisted vectors (used by tests and the reset script)."""
    shutil.rmtree(persist_dir, ignore_errors=True)
