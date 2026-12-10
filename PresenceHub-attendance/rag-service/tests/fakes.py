"""Offline fakes: keyword embeddings and a scripted chat model."""

from __future__ import annotations

import hashlib
import math
import re
from typing import Callable

from langchain_core.embeddings import Embeddings
from langchain_core.messages import AIMessage
from langchain_core.runnables import RunnableLambda

DIM = 256
WORD = re.compile(r"[a-z0-9]+")


class KeywordEmbeddings(Embeddings):
    """Bag-of-words hashed into a fixed vector — similar words → similar vectors."""

    def _embed(self, text: str) -> list[float]:
        vec = [0.0] * DIM
        for token in WORD.findall(text.lower()):
            if len(token) < 3:
                continue
            idx = int(hashlib.md5(token.encode()).hexdigest(), 16) % DIM
            vec[idx] += 1.0
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return [self._embed(t) for t in texts]

    def embed_query(self, text: str) -> list[float]:
        return self._embed(text)


class ScriptedLLM:
    """Stands in for ChatGroq: per-schema structured responses + a fixed text reply."""

    def __init__(self, structured: dict[str, Callable] | None = None, text: str = "Answer [1]") -> None:
        self.structured = structured or {}
        self.text = text
        self.calls: list[str] = []

    def with_structured_output(self, schema, **_):
        def run(messages):
            self.calls.append(schema.__name__)
            fn = self.structured.get(schema.__name__)
            if fn is None:
                raise RuntimeError(f"no scripted response for {schema.__name__}")
            return fn(messages)

        return RunnableLambda(run)

    def invoke(self, messages, **_):
        self.calls.append("text")
        return AIMessage(content=self.text)
