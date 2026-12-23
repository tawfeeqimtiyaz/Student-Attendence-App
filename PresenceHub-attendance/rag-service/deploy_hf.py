"""Deploy the RAG service to a Hugging Face Docker Space (free CPU tier).

One-time setup (from rag-service/):
    .venv\\Scripts\\hf auth login          # paste a *write* token from huggingface.co/settings/tokens

Deploy or update:
    .venv\\Scripts\\python deploy_hf.py --api-url https://<your-api>.vercel.app
    .venv\\Scripts\\python deploy_hf.py --space <user>/<name> --api-url ...   # custom Space name

After the Space is running:
    .venv\\Scripts\\python deploy_hf.py --status   # health + rebuild progress
    .venv\\Scripts\\python deploy_hf.py --sync     # ask it to rebuild its index now

What it does
- Creates the Space (public, Docker SDK) if it does not exist.
- Sets Space secrets from rag-service/.env: NVIDIA_API_KEY, GROQ_API_KEY, and
  RAG_SERVICE_TOKEN = SPACE_SERVICE_TOKEN (generated once and saved in .env;
  copy it into the Vercel API project as RAG_SERVICE_TOKEN). Secrets are never printed.
- Sets Space variables: PRESENCEHUB_API_URL and the model names.
- Uploads Dockerfile, requirements.txt and app/ with a Space README, in one commit.
"""

from __future__ import annotations

import argparse
import secrets
import sys
from pathlib import Path

import httpx
from dotenv import dotenv_values
from huggingface_hub import CommitOperationAdd, CommitOperationDelete, HfApi

ROOT = Path(__file__).resolve().parent
ENV_FILE = ROOT / ".env"
DEFAULT_SPACE_NAME = "presencehub-rag"
UPLOAD = ["Dockerfile", ".dockerignore", "requirements.txt"]
MODELS = {
    "NVIDIA_EMBED_MODEL": "nvidia/nemotron-3.5-embed-1b",
    "GROQ_MODEL": "openai/gpt-oss-120b",
    "GROQ_FAST_MODEL": "openai/gpt-oss-20b",
}

SPACE_README = """---
title: PresenceHub RAG
emoji: 📚
colorFrom: indigo
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
short_description: Study assistant and assignment review for PresenceHub
---

# PresenceHub RAG service

The retrieval-augmented generation service behind PresenceHub's study assistant
and AI assignment review (FastAPI, LangGraph, LangChain, NVIDIA embeddings,
Chroma + FAISS, Groq). It is called by the PresenceHub API with a service token;
every endpoint except `/` and `/health` requires that token.

The index is rebuilt automatically from the PresenceHub API whenever the Space
starts with empty storage.
"""


def fail(message: str) -> None:
    print(f"ERROR: {message}")
    sys.exit(1)


def load_env() -> dict[str, str]:
    if not ENV_FILE.exists():
        fail("rag-service/.env not found - copy .env.example to .env and add your keys first.")
    return {k: (v or "").strip() for k, v in dotenv_values(ENV_FILE).items()}


def space_token(env: dict[str, str]) -> str:
    """The token shared by the Space and the Vercel API (kept only in the local .env)."""
    token = env.get("SPACE_SERVICE_TOKEN", "")
    if token:
        return token
    token = secrets.token_urlsafe(32)
    with ENV_FILE.open("a", encoding="utf-8") as f:
        f.write(
            "\n# Shared secret for the Hugging Face Space and the deployed API (Vercel: RAG_SERVICE_TOKEN)\n"
            f'SPACE_SERVICE_TOKEN="{token}"\n'
        )
    print("- Generated a new service token and saved it in rag-service/.env as SPACE_SERVICE_TOKEN")
    return token


def space_url(api: HfApi, space: str) -> str:
    try:
        host = api.space_info(space).host
        if host:
            return host.rstrip("/")
    except Exception:  # noqa: BLE001 - fall back to the documented subdomain format
        pass
    owner, name = space.split("/", 1)
    return f"https://{owner}-{name}".lower().replace("_", "-").replace(".", "-") + ".hf.space"


def deploy(api: HfApi, space: str, api_url: str, env: dict[str, str]) -> None:
    for key in ("NVIDIA_API_KEY", "GROQ_API_KEY"):
        if not env.get(key):
            fail(f"{key} is empty in rag-service/.env")
    token = space_token(env)

    print(f"- Creating or updating Space {space}")
    api.create_repo(space, repo_type="space", space_sdk="docker", exist_ok=True, private=False)

    print("- Setting secrets (NVIDIA_API_KEY, GROQ_API_KEY, RAG_SERVICE_TOKEN)")
    api.add_space_secret(space, "NVIDIA_API_KEY", env["NVIDIA_API_KEY"])
    api.add_space_secret(space, "GROQ_API_KEY", env["GROQ_API_KEY"])
    api.add_space_secret(space, "RAG_SERVICE_TOKEN", token)

    print("- Setting variables (PRESENCEHUB_API_URL and models)")
    api.add_space_variable(space, "PRESENCEHUB_API_URL", api_url.rstrip("/"))
    for key, default in MODELS.items():
        api.add_space_variable(space, key, env.get(key) or default)

    files = {name: (ROOT / name).read_bytes() for name in UPLOAD}
    for path in sorted((ROOT / "app").rglob("*.py")):
        files[path.relative_to(ROOT).as_posix()] = path.read_bytes()
    files["README.md"] = SPACE_README.encode("utf-8")

    existing = set(api.list_repo_files(space, repo_type="space"))
    stale = sorted(existing - set(files) - {".gitattributes"})
    operations = [CommitOperationAdd(path_in_repo=p, path_or_fileobj=data) for p, data in files.items()]
    operations += [CommitOperationDelete(path_in_repo=p) for p in stale]
    print(f"- Uploading {len(files)} files" + (f", removing {len(stale)} old ones" if stale else ""))
    api.create_commit(space, repo_type="space", operations=operations, commit_message="Deploy PresenceHub RAG service")

    url = space_url(api, space)
    print(
        "\nDone. The Space now builds its image (about 5-10 minutes).\n"
        f"  Space page : https://huggingface.co/spaces/{space}\n"
        f"  Service URL: {url}\n\n"
        "Next, in Vercel -> your API project -> Settings -> Environment Variables:\n"
        f"  RAG_SERVICE_URL   = {url}\n"
        "  RAG_SERVICE_TOKEN = the SPACE_SERVICE_TOKEN value in rag-service/.env\n"
        "then redeploy the API. The Space rebuilds its index from the API on startup;\n"
        "check progress with:  python deploy_hf.py --status"
    )


def call(api: HfApi, space: str, env: dict[str, str], action: str) -> None:
    url = space_url(api, space)
    try:
        if action == "status":
            res = httpx.get(f"{url}/health", timeout=60)
        else:
            res = httpx.post(f"{url}/sync", headers={"X-Service-Token": env.get("SPACE_SERVICE_TOKEN", "")}, timeout=60)
    except httpx.HTTPError as exc:
        fail(f"{url} is not reachable ({exc}). The Space may still be building or waking up.")
    try:
        body = res.json()
    except ValueError:
        fail(f"{url} answered {res.status_code} without JSON - the Space is probably still starting.")
    print(f"{url} -> {res.status_code}")
    for key, value in body.items():
        print(f"  {key}: {value}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--space", help=f"<user>/<name> (default: <your user>/{DEFAULT_SPACE_NAME})")
    parser.add_argument("--api-url", help="Public URL of the PresenceHub API, e.g. https://my-api.vercel.app")
    parser.add_argument("--status", action="store_true", help="Show the running Space's health and rebuild progress")
    parser.add_argument("--sync", action="store_true", help="Ask the running Space to rebuild its index now")
    args = parser.parse_args()

    api = HfApi()
    try:
        user = api.whoami()["name"]
    except Exception:  # noqa: BLE001
        fail("Not logged in to Hugging Face. Run:  .venv\\Scripts\\hf auth login  (use a write token)")
    space = args.space or f"{user}/{DEFAULT_SPACE_NAME}"
    env = load_env()

    if args.status or args.sync:
        call(api, space, env, "status" if args.status else "sync")
    elif not args.api_url:
        fail("Pass --api-url with your deployed API, e.g. --api-url https://student-attendence-app-gray.vercel.app")
    else:
        deploy(api, space, args.api_url, env)


if __name__ == "__main__":
    main()
