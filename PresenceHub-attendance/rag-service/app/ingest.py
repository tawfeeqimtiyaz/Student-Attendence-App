"""Document ingestion: text extraction from uploads and chunking."""

from __future__ import annotations

import io
from dataclasses import dataclass
from pathlib import Path

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

TEXT_EXTENSIONS = {".txt", ".md", ".py", ".c", ".cpp", ".java", ".js", ".ts", ".html", ".css", ".sql"}


class UnsupportedFile(ValueError):
    pass


def extract_text(filename: str, data: bytes) -> str:
    """Return the plain text of an uploaded file (PDF, DOCX, PPTX or text/code)."""
    ext = Path(filename).suffix.lower()

    if ext == ".pdf":
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(data))
        pages = [(page.extract_text() or "").strip() for page in reader.pages]
        return "\n\n".join(f"[Page {i}]\n{text}" for i, text in enumerate(pages, 1) if text)

    if ext == ".docx":
        from docx import Document as DocxDocument

        doc = DocxDocument(io.BytesIO(data))
        parts = [p.text for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                cells = [c.text.strip() for c in row.cells if c.text.strip()]
                if cells:
                    parts.append(" | ".join(cells))
        return "\n".join(parts)

    if ext == ".pptx":
        from pptx import Presentation

        deck = Presentation(io.BytesIO(data))
        slides = []
        for i, slide in enumerate(deck.slides, 1):
            texts = [shape.text_frame.text.strip() for shape in slide.shapes if shape.has_text_frame and shape.text_frame.text.strip()]
            if texts:
                slides.append(f"[Slide {i}]\n" + "\n".join(texts))
        return "\n\n".join(slides)

    if ext in TEXT_EXTENSIONS:
        return data.decode("utf-8", errors="replace")

    raise UnsupportedFile(f"Unsupported file type: {ext or 'unknown'}")


@dataclass
class MaterialMeta:
    material_id: str
    course_id: str
    course_code: str
    course_name: str
    title: str
    material_type: str
    module_id: str = ""
    module_number: int = 0
    module_title: str = ""
    section_id: str = ""

    def header(self) -> str:
        module = f" | Module {self.module_number}: {self.module_title}" if self.module_title else ""
        return f"[{self.course_code} — {self.course_name}{module} | {self.title} ({self.material_type})]"

    def metadata(self) -> dict:
        # Chroma metadata values must be str / int / float / bool (never None).
        return {
            "material_id": self.material_id,
            "course_id": self.course_id,
            "course_code": self.course_code,
            "title": self.title,
            "material_type": self.material_type,
            "module_id": self.module_id or "",
            "module_number": int(self.module_number or 0),
            "module_title": self.module_title or "",
            "section_id": self.section_id or "",
        }


def build_chunks(meta: MaterialMeta, text: str, chunk_size: int = 1000, chunk_overlap: int = 150) -> list[Document]:
    """Split text into overlapping chunks, each prefixed with its course/module context."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n## ", "\n### ", "\n\n", "\n", ". ", " ", ""],
    )
    header = meta.header()
    base = meta.metadata()
    pieces = [p.strip() for p in splitter.split_text(text) if p.strip()]
    return [
        Document(page_content=f"{header}\n{piece}", metadata={**base, "chunk_index": i})
        for i, piece in enumerate(pieces)
    ]


def strip_header(page_content: str) -> str:
    """Chunk text without the context header line."""
    if page_content.startswith("[") and "\n" in page_content:
        return page_content.split("\n", 1)[1]
    return page_content
