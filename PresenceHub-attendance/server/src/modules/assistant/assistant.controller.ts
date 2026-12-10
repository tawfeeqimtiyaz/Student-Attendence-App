// ============================================
// Study Assistant Controller
// ============================================

import { asyncHandler } from '../../utils/asyncHandler.js';
import { AssistantService } from './assistant.service.js';

export const status = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await AssistantService.status() });
});
export const listThreads = asyncHandler(async (req, res) => {
  const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
  res.json({ success: true, data: await AssistantService.listThreads(req.user!.userId, courseId) });
});
export const getThread = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await AssistantService.getThread(req.user!.userId, req.params.threadId) });
});
export const deleteThread = asyncHandler(async (req, res) => {
  await AssistantService.deleteThread(req.user!.userId, req.params.threadId);
  res.json({ success: true, message: 'Conversation deleted' });
});
export const chat = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await AssistantService.chat(req.user!, req.body) });
});
