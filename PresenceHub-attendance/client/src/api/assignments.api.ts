// ============================================
// Assignments API — faculty publish/review, students submit
// ============================================

import type { ApiResponse } from '@college-erp/shared';
import api, { unwrap } from './axios';
import type { AssignmentSubmissions, FacultyAssignment, StudentAssignment, Submission } from '../types/learning';

export interface AssignmentPayload {
  sectionId: string;
  moduleId?: string | null;
  title: string;
  description: string;
  instructions?: string;
  maxMarks: number;
  dueDate: string;
  allowLate: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
}

export interface ReviewPayload {
  status: 'APPROVED' | 'REJECTED' | 'RESUBMIT';
  marksAwarded?: number;
  feedback?: string;
}

export const assignmentsApi = {
  // Faculty
  list: () => api.get<ApiResponse<FacultyAssignment[]>>('/assignments').then(unwrap),
  create: (data: AssignmentPayload) => api.post<ApiResponse<FacultyAssignment>>('/assignments', data).then(unwrap),
  update: (id: string, data: Partial<Omit<AssignmentPayload, 'sectionId'>>) =>
    api.patch<ApiResponse<FacultyAssignment>>(`/assignments/${id}`, data).then(unwrap),
  remove: (id: string) => api.delete(`/assignments/${id}`),
  submissions: (id: string) => api.get<ApiResponse<AssignmentSubmissions>>(`/assignments/${id}/submissions`).then(unwrap),
  aiReview: (submissionId: string) =>
    api.post<ApiResponse<Submission>>(`/assignments/submissions/${submissionId}/ai-review`, {}, { timeout: 3 * 60_000 }).then(unwrap),
  review: (submissionId: string, data: ReviewPayload) =>
    api.patch<ApiResponse<Submission>>(`/assignments/submissions/${submissionId}/review`, data).then(unwrap),

  // Student
  mine: () => api.get<ApiResponse<StudentAssignment[]>>('/assignments/mine').then(unwrap),
  submit: (id: string, form: FormData) =>
    api
      .post<ApiResponse<Submission>>(`/assignments/${id}/submit`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(unwrap),

  // Shared
  submissionFileUrl: (submissionId: string) => `/assignments/submissions/${submissionId}/file`,
};
