// ============================================
// Courses Routes — course content for every role
// Reads: any signed-in user with access to the course.
// Writes: faculty teaching the course, or admins.
// ============================================

import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { singleFile } from '../../middleware/upload.middleware.js';
import {
  Role,
  courseModuleSchema,
  updateCourseModuleSchema,
  textbookSchema,
  updateTextbookSchema,
  studyMaterialSchema,
  updateStudyMaterialSchema,
} from '../../shared/index.js';
import * as C from './courses.controller.js';

const router = Router();
const editors = requireRole(Role.FACULTY, Role.ADMIN);

router.use(authMiddleware);

router.get('/', C.listCourses);

// ---- Knowledge base (RAG index) ----
router.get('/knowledge-base/status', editors, C.knowledgeBaseStatus);
router.post('/knowledge-base/reindex', requireRole(Role.ADMIN), C.reindexAll);

// ---- Item routes (declared before /:courseId) ----
router.get('/materials/:materialId/file', C.downloadMaterialFile);
router.patch('/materials/:materialId', editors, singleFile(), validate(updateStudyMaterialSchema), C.updateMaterial);
router.delete('/materials/:materialId', editors, C.deleteMaterial);
router.patch('/modules/:moduleId', editors, validate(updateCourseModuleSchema), C.updateModule);
router.delete('/modules/:moduleId', editors, C.deleteModule);
router.patch('/textbooks/:textbookId', editors, validate(updateTextbookSchema), C.updateTextbook);
router.delete('/textbooks/:textbookId', editors, C.deleteTextbook);

// ---- Course routes ----
router.get('/:courseId', C.getCourse);
router.post('/:courseId/modules', editors, validate(courseModuleSchema), C.createModule);
router.post('/:courseId/textbooks', editors, validate(textbookSchema), C.createTextbook);
router.post('/:courseId/materials', editors, singleFile(), validate(studyMaterialSchema), C.createMaterial);
router.post('/:courseId/reindex', editors, C.reindexCourse);

export const courseRoutes = router;
