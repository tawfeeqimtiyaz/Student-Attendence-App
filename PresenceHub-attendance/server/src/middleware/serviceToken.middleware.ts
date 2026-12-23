// ============================================
// Service-token auth — for calls from the RAG service (not from browsers).
// The shared secret travels in the X-Service-Token header; the same value is
// RAG_SERVICE_TOKEN here and in the RAG service's environment.
// ============================================

import crypto from 'crypto';
import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const requireServiceToken: RequestHandler = (req, _res, next) => {
  const expected = env.RAG_SERVICE_TOKEN;
  if (!expected) {
    next(new AppError('RAG_SERVICE_TOKEN is not configured on the API', 503));
    return;
  }
  const given = Buffer.from(req.get('x-service-token') ?? '');
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) {
    next(AppError.unauthorized('Invalid service token'));
    return;
  }
  next();
};
