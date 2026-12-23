# PresenceHub RAG service

The retrieval-augmented generation (RAG) service behind PresenceHub's **study assistant** and **AI assignment review**. It is a small FastAPI app built with **LangGraph** and **LangChain**, called only by the PresenceHub API (`server/src/services/rag.client.ts`), never directly by the browser.

| Concern | Choice |
|---------|--------|
| Embeddings | NVIDIA NIM `nvidia/nemotron-3.5-embed-1b` (`langchain-nvidia-ai-endpoints`) |
| Vector stores | **Chroma** (persistent source of truth, cosine) + **FAISS** (in-memory per-course index built from Chroma's stored vectors, MMR search) |
| LLMs | Groq: `openai/gpt-oss-120b` (answers, reviews) and `openai/gpt-oss-20b` (routing, grading) via `langchain-groq` |
| Orchestration | LangGraph `StateGraph` workflows |
| Parsing | pypdf, python-docx, python-pptx, plain text and source code |

## Run it

```bash
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env              # set NVIDIA_API_KEY and GROQ_API_KEY
python -m uvicorn app.main:app --reload --port 8001
```

From `PresenceHub-attendance/` the same is `npm run dev:rag` (it uses `.venv` automatically; set `RAG_PORT` to change the port, and keep `RAG_SERVICE_URL` in `server/.env` in step). Then index the course materials stored in PostgreSQL with `npm run rag:index`; after that, the API keeps the index in sync whenever faculty save, unpublish or delete a material.

The service starts without API keys: `/health` reports what is missing, and the other endpoints return `503` until the keys are set.

## Endpoints

All endpoints except `/health` require the `X-Service-Token` header when `RAG_SERVICE_TOKEN` is set.

| Method | Path | Body | Purpose |
|--------|------|------|---------|
| GET | `/health` | — | Status, configured providers, models, chunk count |
| POST | `/documents` | form: `material_id`, `course_id`, `course_code`, `course_name`, `title`, `material_type`, `module_id`, `module_number`, `module_title`, `section_id`, `content`, optional `file` | Extract, chunk, embed and upsert one material (replaces its earlier chunks) |
| DELETE | `/documents/{material_id}` | — | Remove a material's chunks |
| POST | `/chat` | JSON: `question`, `course_id`, `course_code`, `course_name`, `module_id?`, `module_title?`, `section_ids?`, `history[]` | Answer a question from the course's materials |
| POST | `/sync` | — | Rebuild the whole index from the PresenceHub API in the background (needs `PRESENCEHUB_API_URL`) |
| POST | `/review` | form: `course_id`, `course_name`, `module_title`, `assignment_title`, `assignment_description`, `instructions`, `max_marks`, `submission_text`, optional `file` | Suggest marks and feedback for a submission |

## Workflows

### Study assistant (`app/graphs/chat_graph.py`)

```
START → analyze ─┬─ smalltalk ─────────────────────────────→ END
                 ├─ off_topic ─────────────────────────────→ END
                 └─ retrieve → grade ─┬─ generate ─────────→ END
                        ↑             ├─ broaden ──┐
                        └─────────────┼────────────┘   (once: drop the module filter)
                                      └─ no_context ───────→ END
```

- **analyze** — classifies the message (course question, small talk, off-topic) and rewrites follow-ups into a standalone search query using the chat history.
- **retrieve** — embeds the query once, runs a filtered Chroma similarity search and a FAISS MMR search over the course's chunks (limited to materials for all sections or the student's own), and merges both with reciprocal-rank fusion (k = 60).
- **grade** — the fast model keeps only chunks that help answer the question.
- **generate** — answers only from the kept chunks and cites them as `[1]`, `[2]`, …
- **broaden / no_context** — if a module-scoped search finds nothing useful, retry once over the whole course; if still nothing, say so rather than guess.

### Assignment review (`app/graphs/review_graph.py`)

```
START → check ─┬─ empty ──────────────────────────────→ END
               └─ plan → retrieve → evaluate → finalize → END
```

- **check** — is there enough submitted text (typed or extracted from the file)?
- **plan** — lists the concepts the task and rubric require.
- **retrieve** — fetches course material for those concepts.
- **evaluate** — produces suggested marks, verdict (approve / revise / reject), summary, strengths, improvements, concept coverage and integrity flags.
- **finalize** — clamps marks to `0…max_marks` in half-mark steps.

LLM structured outputs go through `app/llm_utils.structured`, which falls back to safe defaults if the model returns something unusable, so one bad response never fails a request.

## Layout

```
app/
  config.py        settings from .env (pydantic-settings)
  providers.py     lazy NVIDIA embeddings and Groq chat models
  ingest.py        text extraction, chunk headers and metadata, splitting
  vectorstore.py   KnowledgeStore: Chroma + per-course FAISS, hybrid search
  prompts.py       all prompts
  llm_utils.py     structured-output helper
  graphs/          chat_graph.py, review_graph.py, common.py
  sync.py          self-rebuild from the PresenceHub API (hosts without a persistent disk)
  main.py          FastAPI app and endpoints
Dockerfile         container image (Hugging Face Spaces, Render, Railway, …)
deploy_hf.py       one-command deploy to a Hugging Face Space
tests/             offline tests with fake embeddings and a scripted LLM
```

## Tests

```bash
pip install -r requirements-dev.txt
python -m pytest
```

The tests use deterministic fake embeddings and a scripted LLM, so they need no API keys or network access. They cover ingestion, hybrid retrieval and filtering, both graphs' routes, and the HTTP endpoints (including the service token).

## Deployment

### Hugging Face Spaces (free)

The service ships as a Docker image ([`Dockerfile`](Dockerfile)) that runs on a free CPU Space. Free Spaces have no persistent disk, so the service **rebuilds its index by itself**: when it starts with an empty index and `PRESENCEHUB_API_URL` is set, it calls the API's `POST /api/v1/internal/knowledge-base/sync` in small batches; the API re-sends each study material to `POST /documents`. A full rebuild of the seeded catalogue takes about 1–2 minutes.

1. Create a Hugging Face account and a **write** token at huggingface.co/settings/tokens, then log in once:
   ```powershell
   .venv\Scripts\hf auth login
   ```
2. Deploy (creates the Space, sets its secrets from `.env`, uploads the code):
   ```powershell
   .venv\Scripts\python deploy_hf.py --api-url https://<your-api>.vercel.app
   ```
   - Secrets: `NVIDIA_API_KEY`, `GROQ_API_KEY` and `RAG_SERVICE_TOKEN`. The token is generated once and saved in `.env` as `SPACE_SERVICE_TOKEN`; it is never printed.
   - Variables: `PRESENCEHUB_API_URL` and the model names.
3. In the Vercel API project, set `RAG_SERVICE_URL` to the Space URL the script prints (`https://<user>-presencehub-rag.hf.space`) and `RAG_SERVICE_TOKEN` to the `SPACE_SERVICE_TOKEN` value, then redeploy.
4. Check progress: `.venv\Scripts\python deploy_hf.py --status`. Force a rebuild at any time with `--sync` or **Settings → Reindex all**.

Run step 2 again to ship code changes. Notes:
- The Space is public, but every endpoint except `/` and `/health` requires the service token, and the service refuses to run its endpoints on a Space without one. API docs (`/docs`) are disabled in the image.
- A free Space sleeps after about 48 hours without traffic; the next request wakes it (about a minute) and the index is rebuilt automatically.
- NVIDIA's safety screening sometimes refuses teaching material that contains raw HTML (for example a sign-up form). The service then embeds that chunk with its markup neutralised; the stored text stays unchanged.

### Other hosts

The same image runs on Render, Railway, Fly.io or any Docker host (`PORT` sets the port). With a persistent disk mounted at `DATA_DIR` the index survives restarts; without one, set `PRESENCEHUB_API_URL` and the service rebuilds itself as above. Set the same `RAG_SERVICE_TOKEN` here and on the PresenceHub API, and point the API's `RAG_SERVICE_URL` at this service.
