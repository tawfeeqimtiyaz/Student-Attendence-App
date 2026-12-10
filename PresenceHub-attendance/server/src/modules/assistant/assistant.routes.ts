// ============================================
// Study Assistant Routes — students and faculty
// ============================================

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { Role, assistantChatSchema } from '../../shared/index.js';
import * as C from './assistant.controller.js';

const router = Router();

// LLM calls cost money — cap each user at 20 questions per minute.
const chatLimiter = rateLimit({
  windowMs: 60_000,
  limit: 20,
  keyGenerator: (req) => req.user?.userId ?? req.ip ?? 'anonymous',
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many questions — please wait a minute and try again.' },
});

router.use(authMiddleware);
router.use(requireRole(Role.STUDENT, Role.FACULTY));

router.get('/status', C.status);
router.get('/threads', C.listThreads);
router.get('/threads/:threadId', C.getThread);
router.delete('/threads/:threadId', C.deleteThread);
router.post('/chat', chatLimiter, validate(assistantChatSchema), C.chat);

export const assistantRoutes = router;
