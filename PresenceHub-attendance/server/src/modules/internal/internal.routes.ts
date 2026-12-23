// ============================================
// Internal routes — called by the RAG service with the shared service token.
// POST /api/v1/internal/knowledge-base/sync  { cursor?, limit? }
//   Re-sends one small batch of study materials to the RAG service, so a host
//   without persistent storage (free Hugging Face Spaces) can rebuild its
//   index after a restart without any single request outliving serverless
//   time limits.
// ============================================

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireServiceToken } from '../../middleware/serviceToken.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { KnowledgeBase } from '../../services/knowledgeBase.service.js';

const router = Router();

// Generous for the rebuild loop, tight enough to blunt token guessing.
const internalLimiter = rateLimit({ windowMs: 60_000, max: 120, standardHeaders: true, legacyHeaders: false });

router.post(
  '/knowledge-base/sync',
  internalLimiter,
  requireServiceToken,
  asyncHandler(async (req, res) => {
    const cursor = typeof req.body?.cursor === 'string' && req.body.cursor ? req.body.cursor : null;
    const limit = Math.min(Math.max(Number(req.body?.limit) || 5, 1), 20);
    const data = await KnowledgeBase.syncBatch(cursor, limit);
    res.json({ success: true, data });
  })
);

export { router as internalRoutes };
