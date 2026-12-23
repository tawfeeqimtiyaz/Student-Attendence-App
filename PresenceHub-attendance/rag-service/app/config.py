"""Service configuration, read from environment variables / .env."""

from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # ---- NVIDIA (embeddings) ----
    nvidia_api_key: str = ""
    nvidia_embed_model: str = "nvidia/nemotron-3.5-embed-1b"

    # ---- Groq (LLM) ----
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    groq_fast_model: str = "openai/gpt-oss-20b"
    llm_temperature: float = 0.2

    # ---- Vector stores ----
    data_dir: Path = Path("data")
    chroma_collection: str = "presencehub_materials"

    # ---- Chunking & retrieval ----
    chunk_size: int = 1000
    chunk_overlap: int = 150
    retrieval_k: int = 6

    # ---- Security / limits ----
    service_token: str = Field(default="", validation_alias="RAG_SERVICE_TOKEN")
    max_upload_mb: int = 10
    # Interactive API docs (/docs). The container image turns them off.
    docs_enabled: bool = True
    # Set by Hugging Face on every Space; a public deployment must use a service token.
    space_id: str = Field(default="", validation_alias="SPACE_ID")

    # ---- Self-rebuild (hosts without persistent storage, e.g. free HF Spaces) ----
    # Base URL of the PresenceHub API. When set, an empty index is rebuilt on startup
    # by asking the API to re-send its study materials in batches.
    presencehub_api_url: str = ""
    sync_batch_size: int = 5
    sync_max_wait_s: int = 1800

    @property
    def chroma_dir(self) -> Path:
        return self.data_dir / "chroma"


@lru_cache
def get_settings() -> Settings:
    return Settings()
