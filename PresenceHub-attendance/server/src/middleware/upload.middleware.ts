// ============================================
// File Upload Middleware (multer, in-memory)
// Files are validated here and persisted to the database by files.service.
// ============================================

import multer from 'multer';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import { MAX_UPLOAD_MB, UPLOAD_EXTENSIONS } from '../shared/index.js';
import { AppError } from '../utils/AppError.js';

const allowed = new Set<string>(UPLOAD_EXTENSIONS);

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 1, fields: 30 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.has(ext)) {
      cb(AppError.badRequest(`Unsupported file type "${ext || 'unknown'}". Allowed: ${UPLOAD_EXTENSIONS.join(', ')}`));
      return;
    }
    cb(null, true);
  },
});

/** Accept one optional file in `field`; turns multer errors into 400s. */
export function singleFile(field = 'file') {
  const handler = uploader.single(field);
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res, (err: unknown) => {
      if (!err) return next();
      if (err instanceof multer.MulterError) {
        const message =
          err.code === 'LIMIT_FILE_SIZE' ? `File is too large (max ${MAX_UPLOAD_MB} MB)` : `Upload failed: ${err.message}`;
        return next(AppError.badRequest(message));
      }
      next(err);
    });
  };
}
