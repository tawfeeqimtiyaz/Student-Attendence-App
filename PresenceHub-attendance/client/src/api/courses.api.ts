// ============================================
// Courses API — syllabus modules, textbooks, study materials
// ============================================

import type { ApiResponse } from '@college-erp/shared';
import api, { unwrap } from './axios';
import type {
  CourseDetail,
  CourseModule,
  CourseSummary,
  KnowledgeBaseStatus,
  ReindexResult,
  StudyMaterial,
  Textbook,
} from '../types/learning';

export interface ModulePayload {
  number: number;
  title: string;
  description?: string;
  topics: string[];
  hours?: number;
}

export type TextbookPayload = Omit<Textbook, 'id'>;

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

/** Build multipart form data; empty strings are sent so fields can be cleared. */
export function toFormData(fields: Record<string, string | boolean | null | undefined>, file?: File | null) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null) continue;
    form.append(key, String(value));
  }
  if (file) form.append('file', file);
  return form;
}

export const coursesApi = {
  list: () => api.get<ApiResponse<CourseSummary[]>>('/courses').then(unwrap),
  get: (courseId: string) => api.get<ApiResponse<CourseDetail>>(`/courses/${courseId}`).then(unwrap),

  // Modules
  createModule: (courseId: string, data: ModulePayload) =>
    api.post<ApiResponse<CourseModule>>(`/courses/${courseId}/modules`, data).then(unwrap),
  updateModule: (moduleId: string, data: Partial<ModulePayload>) =>
    api.patch<ApiResponse<CourseModule>>(`/courses/modules/${moduleId}`, data).then(unwrap),
  deleteModule: (moduleId: string) => api.delete(`/courses/modules/${moduleId}`),

  // Textbooks
  createTextbook: (courseId: string, data: Partial<TextbookPayload>) =>
    api.post<ApiResponse<Textbook>>(`/courses/${courseId}/textbooks`, data).then(unwrap),
  updateTextbook: (textbookId: string, data: Partial<TextbookPayload>) =>
    api.patch<ApiResponse<Textbook>>(`/courses/textbooks/${textbookId}`, data).then(unwrap),
  deleteTextbook: (textbookId: string) => api.delete(`/courses/textbooks/${textbookId}`),

  // Study materials (multipart: optional file)
  createMaterial: (courseId: string, form: FormData) =>
    api.post<ApiResponse<StudyMaterial>>(`/courses/${courseId}/materials`, form, multipart).then(unwrap),
  updateMaterial: (materialId: string, form: FormData) =>
    api.patch<ApiResponse<StudyMaterial>>(`/courses/materials/${materialId}`, form, multipart).then(unwrap),
  deleteMaterial: (materialId: string) => api.delete(`/courses/materials/${materialId}`),
  materialFileUrl: (materialId: string) => `/courses/materials/${materialId}/file`,

  // Knowledge base
  reindexCourse: (courseId: string) =>
    api.post<ApiResponse<ReindexResult>>(`/courses/${courseId}/reindex`, {}, { timeout: 10 * 60_000 }).then(unwrap),
  reindexAll: () =>
    api.post<ApiResponse<ReindexResult>>('/courses/knowledge-base/reindex', {}, { timeout: 30 * 60_000 }).then(unwrap),
  knowledgeBaseStatus: () => api.get<ApiResponse<KnowledgeBaseStatus>>('/courses/knowledge-base/status').then(unwrap),
};
