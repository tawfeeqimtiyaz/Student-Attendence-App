// ============================================
// Assignments Controller — Request/Response Handling
// ============================================

import { asyncHandler } from '../../utils/asyncHandler.js';
import { FilesService } from '../../services/files.service.js';
import { AssignmentsService } from './assignments.service.js';

// ---- Faculty ----
export const listForFaculty = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await AssignmentsService.listForFaculty(req.user!.userId) });
});
export const create = asyncHandler(async (req, res) => {
  const data = await AssignmentsService.create(req.user!.userId, req.body);
  res.status(201).json({ success: true, data, message: data.status === 'PUBLISHED' ? 'Assignment published' : 'Draft saved' });
});
export const update = asyncHandler(async (req, res) => {
  const data = await AssignmentsService.update(req.user!.userId, req.params.assignmentId, req.body);
  res.json({ success: true, data, message: 'Assignment updated' });
});
export const remove = asyncHandler(async (req, res) => {
  await AssignmentsService.remove(req.user!.userId, req.params.assignmentId);
  res.json({ success: true, message: 'Assignment deleted' });
});
export const listSubmissions = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await AssignmentsService.listSubmissions(req.user!.userId, req.params.assignmentId) });
});
export const aiReview = asyncHandler(async (req, res) => {
  const data = await AssignmentsService.aiReview(req.user!.userId, req.params.submissionId);
  res.json({ success: true, data, message: 'AI review ready' });
});
export const review = asyncHandler(async (req, res) => {
  const data = await AssignmentsService.review(req.user!.userId, req.params.submissionId, req.body);
  res.json({ success: true, data, message: 'Review saved' });
});

// ---- Student ----
export const listForStudent = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await AssignmentsService.listForStudent(req.user!.userId) });
});
export const submit = asyncHandler(async (req, res) => {
  const data = await AssignmentsService.submit(req.user!.userId, req.params.assignmentId, req.body.content, req.file);
  res.json({ success: true, data, message: 'Assignment submitted' });
});

// ---- Shared ----
export const downloadSubmissionFile = asyncHandler(async (req, res) => {
  const fileId = await AssignmentsService.getSubmissionFileId(req.user!, req.params.submissionId);
  await FilesService.send(res, fileId);
});
