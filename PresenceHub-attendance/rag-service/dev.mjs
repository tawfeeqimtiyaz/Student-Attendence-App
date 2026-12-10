// ============================================
// Dev launcher for the RAG service: `npm run dev:rag`
// Uses the project's virtual environment when it exists (rag-service/.venv),
// so the service runs with its own dependencies, and listens on RAG_PORT
// (default 8001 — must match RAG_SERVICE_URL in server/.env).
// ============================================

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const venvPython =
  process.platform === 'win32' ? path.join(root, '.venv', 'Scripts', 'python.exe') : path.join(root, '.venv', 'bin', 'python');
const python = existsSync(venvPython) ? venvPython : process.platform === 'win32' ? 'python' : 'python3';
const port = process.env.RAG_PORT || '8001';

if (python !== venvPython) {
  console.warn('⚠️  rag-service/.venv not found — using the system Python. See rag-service/README.md to create it.');
}
console.log(`▶ RAG service on http://localhost:${port}  (python: ${python})`);

const child = spawn(python, ['-m', 'uvicorn', 'app.main:app', '--reload', '--port', port], { cwd: root, stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
