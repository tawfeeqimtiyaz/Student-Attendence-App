"""Helpers shared by the LangGraph workflows."""

from __future__ import annotations

from ..ingest import strip_header
from ..vectorstore import RetrievedChunk


def format_context(chunks: list[RetrievedChunk], max_chars: int = 1600) -> str:
    if not chunks:
        return "(no excerpts)"
    blocks = []
    for i, c in enumerate(chunks, 1):
        md = c.metadata
        module = f"Module {md.get('module_number')}: {md.get('module_title')} · " if md.get("module_title") else ""
        blocks.append(f"[{i}] {module}{md.get('title')} ({md.get('material_type')})\n{strip_header(c.document.page_content)[:max_chars]}")
    return "\n\n".join(blocks)


def to_sources(chunks: list[RetrievedChunk]) -> list[dict]:
    """Sources in the same order as the numbered excerpts, so [n] maps to sources[n-1]."""
    out = []
    for c in chunks:
        md = c.metadata
        snippet = " ".join(strip_header(c.document.page_content).split())
        out.append(
            {
                "material_id": md.get("material_id"),
                "title": md.get("title"),
                "module_title": md.get("module_title") or None,
                "module_number": md.get("module_number") or None,
                "material_type": md.get("material_type"),
                "snippet": snippet[:280] + ("…" if len(snippet) > 280 else ""),
                "score": c.similarity,
            }
        )
    return out
