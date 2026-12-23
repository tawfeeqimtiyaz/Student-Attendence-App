// ============================================
// RAG Service Client — talks to the Python LangGraph service
// (rag-service/). Every call has a timeout and maps failures to AppErrors
// so the API answers 503/502 instead of hanging.
// ============================================

import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export interface RagSource {
  materialId: string;
  title: string;
  moduleTitle?: string | null;
  moduleNumber?: number | null;
  materialType?: string | null;
  snippet: string;
  score?: number | null;
}

export interface RagChatRequest {
  question: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  moduleId?: string | null;
  moduleTitle?: string | null;
  /** Restrict section-specific materials to these sections ("" = course-wide). */
  sectionIds?: string[];
  history: { role: 'user' | 'assistant'; content: string }[];
}

export interface RagChatResponse {
  answer: string;
  sources: RagSource[];
  route: string;
  rewrittenQuery?: string | null;
  grounded: boolean;
}

export interface RagReviewRequest {
  courseId: string;
  courseName: string;
  moduleTitle?: string | null;
  assignmentTitle: string;
  assignmentDescription: string;
  instructions?: string | null;
  maxMarks: number;
  submissionText?: string | null;
}

export interface RagReview {
  suggestedMarks: number;
  maxMarks: number;
  verdict: 'APPROVE' | 'REVISE' | 'REJECT';
  summary: string;
  strengths: string[];
  improvements: string[];
  conceptCoverage: { concept: string; covered: boolean; note: string }[];
  integrityFlags: string[];
  sources: RagSource[];
  extractedChars: number;
  model: string;
}

export interface RagIndexRequest {
  materialId: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  moduleId?: string | null;
  moduleNumber?: number | null;
  moduleTitle?: string | null;
  sectionId?: string | null;
  title: string;
  materialType: string;
  content?: string | null;
}

export interface RagHealth {
  status: string;
  llmConfigured: boolean;
  embeddingsConfigured: boolean;
  chunks: number;
  llmModel: string;
  embeddingModel: string;
}

export interface UploadPart {
  fileName: string;
  mimeType: string;
  data: Uint8Array;
}

// ---- snake_case <-> camelCase at the service boundary ----
const toSnake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const toCamel = (key: string) => key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

function convertKeys(value: unknown, fn: (k: string) => string): unknown {
  if (Array.isArray(value)) return value.map((v) => convertKeys(v, fn));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [fn(k), convertKeys(v, fn)]));
  }
  return value;
}

function toForm(fields: object, file?: UploadPart | null): FormData {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue;
    form.append(toSnake(k), Array.isArray(v) ? JSON.stringify(v) : String(v));
  }
  if (file) form.append('file', new Blob([Buffer.from(file.data)], { type: file.mimeType }), file.fileName);
  return form;
}

async function request<T>(path: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (env.RAG_SERVICE_TOKEN) headers.set('X-Service-Token', env.RAG_SERVICE_TOKEN);

  let res: Response;
  try {
    res = await fetch(`${env.RAG_SERVICE_URL.replace(/\/+$/, '')}${path}`, {
      ...init,
      headers,
      signal: AbortSignal.timeout(init.timeoutMs ?? env.RAG_TIMEOUT_MS),
    });
  } catch (err) {
    const timedOut = (err as Error)?.name === 'TimeoutError';
    throw new AppError(
      timedOut
        ? 'The study assistant took too long to respond. Please try again.'
        : 'The study assistant service is unavailable. Ask your administrator to start the RAG service.',
      503
    );
  }

  const body = (await res.json().catch(() => null)) as { detail?: unknown } | null;
  if (!res.ok) {
    let detail = typeof body?.detail === 'string' ? body.detail : 'The study assistant could not process this request.';
    // Hosts such as Hugging Face Spaces answer 503 with an HTML page while a sleeping service wakes up.
    if (!body && (res.status === 503 || res.status === 504)) {
      detail = 'The study assistant is starting up. Please try again in a minute.';
    }
    throw new AppError(detail, res.status === 503 || res.status === 504 ? 503 : res.status === 409 ? 409 : 502);
  }
  return convertKeys(body, toCamel) as T;
}

export const ragClient = {
  health: () => request<RagHealth>('/health', { timeoutMs: 5_000 }),

  indexMaterial: (payload: RagIndexRequest, file?: UploadPart | null) =>
    request<{ materialId: string; chunks: number }>('/documents', { method: 'POST', body: toForm(payload, file) }),

  deleteMaterial: (materialId: string) =>
    request<{ deleted: number }>(`/documents/${encodeURIComponent(materialId)}`, { method: 'DELETE' }),

  chat: (payload: RagChatRequest) =>
    request<RagChatResponse>('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(convertKeys(payload, toSnake)),
    }),

  review: (payload: RagReviewRequest, file?: UploadPart | null) =>
    request<RagReview>('/review', { method: 'POST', body: toForm(payload, file) }),

  /** Ask the RAG service to rebuild its whole index from this API, in the background. */
  sync: () => request<{ started: boolean; state: string }>('/sync', { method: 'POST', timeoutMs: 15_000 }),
};
