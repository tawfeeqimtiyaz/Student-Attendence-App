// ============================================
// Stored files — upload persistence & download streaming
// ============================================

import path from 'path';
import { Response } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { AppError } from '../utils/AppError.js';

const MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.md': 'text/markdown',
  '.html': 'text/html',
};

/** Sanitised file name (no paths, no control characters). */
export function safeFileName(name: string): string {
  const base = path.basename(name).replace(/[\u0000-\u001f"\\/]/g, '_').trim();
  return base.slice(-150) || 'file';
}

export function mimeFor(file: Express.Multer.File): string {
  const ext = path.extname(file.originalname).toLowerCase();
  return MIME_BY_EXT[ext] ?? (file.mimetype || 'application/octet-stream');
}

export const FilesService = {
  async save(file: Express.Multer.File, tx: Prisma.TransactionClient = prisma) {
    return tx.storedFile.create({
      data: {
        fileName: safeFileName(file.originalname),
        mimeType: mimeFor(file),
        size: file.size,
        data: file.buffer,
      },
      select: { id: true, fileName: true, mimeType: true, size: true },
    });
  },

  async send(res: Response, fileId: string) {
    const file = await prisma.storedFile.findUnique({ where: { id: fileId } });
    if (!file) throw AppError.notFound('File not found');
    // Uploaded HTML must never render inline on our origin.
    const inline = file.mimeType === 'application/pdf';
    res.setHeader('Content-Type', inline ? file.mimeType : 'application/octet-stream');
    res.setHeader('Content-Length', String(file.size));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.fileName)}`
    );
    res.end(Buffer.from(file.data));
  },
};

/** Columns to return for a file reference (never the bytes). */
export const fileMetaSelect = { id: true, fileName: true, mimeType: true, size: true } as const;
