# ============================================
# PresenceHub RAG service — container image
# Built for Hugging Face Docker Spaces (port 7860, user 1000); also runs on
# Render, Railway, Fly.io or any Docker host (set PORT to change the port).
# ============================================

FROM python:3.11-slim

# Spaces run containers as uid 1000 with a writable home directory.
RUN useradd --create-home --uid 1000 user
USER user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DATA_DIR=/home/user/data \
    DOCS_ENABLED=false \
    PORT=7860
WORKDIR /home/user/app

COPY --chown=user requirements.txt .
RUN pip install --user -r requirements.txt

COPY --chown=user app ./app

EXPOSE 7860
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
