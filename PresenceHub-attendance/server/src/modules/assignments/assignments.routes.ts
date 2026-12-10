// ============================================
// Assignments Routes
// ============================================

import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { singleFile } from '../../middleware/upload.middleware.js';
import { Role, assignmentSchema, updateAssignmentSchema, submitAssignmentSchema, reviewSubmissionSchema } from '../../shared/index.js';
import * as C from './assignments.controller.js';

const router = Router();
const faculty = requireRole(Role.FACULTY);
const student = requireRole(Role.STUDENT);

router.use(authMiddleware);

// ---- Student ----
router.get('/mine', student, C.listForStudent);
router.post('/:assignmentId/submit', student, singleFile(), validate(submitAssignmentSchema), C.submit);

// ---- Faculty ----
router.get('/', faculty, C.listForFaculty);
router.post('/', faculty, validate(assignmentSchema), C.create);
router.patch('/:assignmentId', faculty, validate(updateAssignmentSchema), C.update);
router.delete('/:assignmentId', faculty, C.remove);
router.get('/:assignmentId/submissions', faculty, C.listSubmissions);
router.post('/submissions/:submissionId/ai-review', faculty, C.aiReview);
router.patch('/submissions/:submissionId/review', faculty, validate(reviewSubmissionSchema), C.review);

// ---- Shared ----
router.get('/submissions/:submissionId/file', requireRole(Role.FACULTY, Role.STUDENT), C.downloadSubmissionFile);

export const assignmentRoutes = router;
