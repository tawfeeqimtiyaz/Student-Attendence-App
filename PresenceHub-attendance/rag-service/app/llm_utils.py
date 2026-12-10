"""Small helpers around LangChain chat models."""

from __future__ import annotations

import logging
from typing import TypeVar

from langchain_core.messages import BaseMessage
from pydantic import BaseModel

log = logging.getLogger("rag.llm")
T = TypeVar("T", bound=BaseModel)


def structured(llm, schema: type[T], messages: list[BaseMessage], default: T | None = None) -> T:
    """Call `llm` for a `schema` object. On failure return `default` (or re-raise if none)."""
    try:
        result = llm.with_structured_output(schema).invoke(messages)
        if isinstance(result, schema):
            return result
        if isinstance(result, dict):
            return schema.model_validate(result)
        raise ValueError(f"Unexpected structured output: {type(result).__name__}")
    except Exception as exc:  # noqa: BLE001 — model/tool-call failures are expected occasionally
        if default is None:
            raise
        log.warning("Structured call for %s failed, using default: %s", schema.__name__, exc)
        return default


def text_of(message) -> str:
    content = getattr(message, "content", message)
    if isinstance(content, list):
        return "".join(part.get("text", "") if isinstance(part, dict) else str(part) for part in content)
    return str(content)
