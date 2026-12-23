// ============================================
// Courses Controller — Request/Response Handling
// ============================================

import { asyncHandler } from '../../utils/asyncHandler.js';
import { FilesService } from '../../services/files.service.js';
import { CoursesService } from './courses.service.js';

export const listCourses = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await CoursesService.listCourses(req.user!) });
});

export const getCourse = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await CoursesService.getCourse(req.user!, req.params.courseId) });
});

// ---- Modules ----
export const createModule = asyncHandler(async (req, res) => {
  const data = await CoursesService.createModule(req.user!, req.params.courseId, req.body);
  res.status(201).json({ success: true, data, message: 'Module added' });
});
export const updateModule = asyncHandler(async (req, res) => {
  const data = await CoursesService.updateModule(req.user!, req.params.moduleId, req.body);
  res.json({ success: true, data, message: 'Module updated' });
});
export const deleteModule = asyncHandler(async (req, res) => {
  await CoursesService.deleteModule(req.user!, req.params.moduleId);
  res.json({ success: true, message: 'Module deleted' });
});

// ---- Textbooks ----
export const createTextbook = asyncHandler(async (req, res) => {
  const data = await CoursesService.createTextbook(req.user!, req.params.courseId, req.body);
  res.status(201).json({ success: true, data, message: 'Book added' });
});
export const updateTextbook = asyncHandler(async (req, res) => {
  const data = await CoursesService.updateTextbook(req.user!, req.params.textbookId, req.body);
  res.json({ success: true, data, message: 'Book updated' });
});
export const deleteTextbook = asyncHandler(async (req, res) => {
  await CoursesService.deleteTextbook(req.user!, req.params.textbookId);
  res.json({ success: true, message: 'Book removed' });
});

// ---- Study materials ----
export const createMaterial = asyncHandler(async (req, res) => {
  const data = await CoursesService.createMaterial(req.user!, req.params.courseId, req.body, req.file);
  res.status(201).json({ success: true, data, message: 'Study material added' });
});
export const updateMaterial = asyncHandler(async (req, res) => {
  const data = await CoursesService.updateMaterial(req.user!, req.params.materialId, req.body, req.file);
  res.json({ success: true, data, message: 'Study material updated' });
});
export const deleteMaterial = asyncHandler(async (req, res) => {
  await CoursesService.deleteMaterial(req.user!, req.params.materialId);
  res.json({ success: true, message: 'Study material deleted' });
});
export const downloadMaterialFile = asyncHandler(async (req, res) => {
  const fileId = await CoursesService.getMaterialFileId(req.user!, req.params.materialId);
  await FilesService.send(res, fileId);
});

// ---- Knowledge base ----
export const reindexCourse = asyncHandler(async (req, res) => {
  const data = await CoursesService.reindexCourse(req.user!, req.params.courseId);
  res.json({ success: true, data, message: 'Course materials re-indexed' });
});
export const reindexAll = asyncHandler(async (_req, res) => {
  const data = await CoursesService.reindexAll();
  const message = 'background' in data ? 'Knowledge base rebuild started in the background' : 'Knowledge base re-indexed';
  res.json({ success: true, data, message });
});
export const knowledgeBaseStatus = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await CoursesService.knowledgeBaseStatus(req.user!) });
});
