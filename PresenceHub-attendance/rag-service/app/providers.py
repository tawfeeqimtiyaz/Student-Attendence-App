"""Model providers: NVIDIA embeddings and Groq chat models.

Created lazily so the service can start (and report its health) before the
API keys are configured. Tests inject fakes through the constructor.
"""

from __future__ import annotations

import warnings
from functools import cached_property
from typing import Any

from langchain_core.embeddings import Embeddings

from .config import Settings

# Newer NVIDIA models (e.g. nemotron-3.5-embed-1b) are served by the API but not yet
# in langchain-nvidia-ai-endpoints' built-in catalogue; inference works, the warning is noise.
warnings.filterwarnings("ignore", message=r".*type is unknown and inference may fail.*")


class ProviderNotConfigured(RuntimeError):
    """Raised when a model is needed but its API key is missing."""


class Providers:
    def __init__(
        self,
        settings: Settings,
        embeddings: Embeddings | None = None,
        llm: Any | None = None,
        fast_llm: Any | None = None,
    ) -> None:
        self.settings = settings
        self._embeddings = embeddings
        self._llm = llm
        self._fast_llm = fast_llm

    @property
    def embeddings_configured(self) -> bool:
        return self._embeddings is not None or bool(self.settings.nvidia_api_key)

    @property
    def llm_configured(self) -> bool:
        return self._llm is not None or bool(self.settings.groq_api_key)

    @cached_property
    def embeddings(self) -> Embeddings:
        if self._embeddings is not None:
            return self._embeddings
        if not self.settings.nvidia_api_key:
            raise ProviderNotConfigured("NVIDIA_API_KEY is not set — embeddings are unavailable.")
        from langchain_nvidia_ai_endpoints import NVIDIAEmbeddings

        return NVIDIAEmbeddings(
            model=self.settings.nvidia_embed_model,
            api_key=self.settings.nvidia_api_key,
            truncate="END",
        )

    def _groq(self, model: str, temperature: float):
        if not self.settings.groq_api_key:
            raise ProviderNotConfigured("GROQ_API_KEY is not set — the language model is unavailable.")
        from langchain_groq import ChatGroq

        return ChatGroq(
            model=model,
            api_key=self.settings.groq_api_key,
            temperature=temperature,
            max_retries=2,
            timeout=60,
        )

    @cached_property
    def llm(self):
        """Main model — answers and assignment evaluation."""
        if self._llm is not None:
            return self._llm
        return self._groq(self.settings.groq_model, self.settings.llm_temperature)

    @cached_property
    def fast_llm(self):
        """Small, fast model — routing, query rewriting and relevance grading."""
        if self._fast_llm is not None:
            return self._fast_llm
        if self._llm is not None:
            return self._llm
        return self._groq(self.settings.groq_fast_model, 0.0)
