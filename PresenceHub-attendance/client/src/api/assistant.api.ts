// ============================================
// Study Assistant API — course-scoped RAG chat
// ============================================

import type { ApiResponse } from '@college-erp/shared';
import api, { unwrap } from './axios';
import type { AssistantStatus, ChatResponse, ChatThread, ChatThreadSummary } from '../types/learning';

export const assistantApi = {
  status: () => api.get<ApiResponse<AssistantStatus>>('/assistant/status').then(unwrap),
  threads: (courseId?: string) =>
    api.get<ApiResponse<ChatThreadSummary[]>>('/assistant/threads', { params: courseId ? { courseId } : {} }).then(unwrap),
  thread: (threadId: string) => api.get<ApiResponse<ChatThread>>(`/assistant/threads/${threadId}`).then(unwrap),
  deleteThread: (threadId: string) => api.delete(`/assistant/threads/${threadId}`),
  chat: (data: { courseId: string; moduleId?: string | null; threadId?: string | null; message: string }) =>
    api.post<ApiResponse<ChatResponse>>('/assistant/chat', data, { timeout: 2 * 60_000 }).then(unwrap),
};
