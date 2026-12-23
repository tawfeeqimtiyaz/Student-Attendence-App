// ============================================
// Knowledge base sync — keeps the RAG index in step with study materials.
// Indexing is best-effort: a failure is recorded on the material
// (indexStatus = FAILED + indexError) and never blocks the upload itself.
// ============================================

import { prisma } from '../config/database.js';
import { ragClient } from './rag.client.js';

export const KnowledgeBase = {
  /** Index (or un-index) one material according to its current state. */
  async syncMaterial(materialId: string): Promise<void> {
    const material = await prisma.studyMaterial.findUnique({
      where: { id: materialId },
      include: {
        course: { select: { id: true, code: true, name: true } },
        module: { select: { id: true, number: true, title: true } },
        file: true,
      },
    });
    if (!material) return;

    const hasText = Boolean(material.content?.trim()) || Boolean(material.file);
    try {
      if (!material.isPublished || !hasText) {
        await ragClient.deleteMaterial(material.id);
        await prisma.studyMaterial.update({
          where: { id: material.id },
          data: { indexStatus: 'NOT_INDEXED', indexError: null, chunkCount: null, indexedAt: null },
        });
        return;
      }

      const result = await ragClient.indexMaterial(
        {
          materialId: material.id,
          courseId: material.course.id,
          courseCode: material.course.code,
          courseName: material.course.name,
          moduleId: material.module?.id,
          moduleNumber: material.module?.number,
          moduleTitle: material.module?.title,
          sectionId: material.sectionId,
          title: material.title,
          materialType: material.type,
          content: [material.description, material.content].filter(Boolean).join('\n\n'),
        },
        material.file
          ? { fileName: material.file.fileName, mimeType: material.file.mimeType, data: material.file.data }
          : null
      );
      await prisma.studyMaterial.update({
        where: { id: material.id },
        data: { indexStatus: 'INDEXED', indexError: null, chunkCount: result.chunks, indexedAt: new Date() },
      });
    } catch (err) {
      await prisma.studyMaterial
        .update({
          where: { id: material.id },
          data: { indexStatus: 'FAILED', indexError: (err as Error).message.slice(0, 500) },
        })
        .catch(() => undefined);
    }
  },

  async removeMaterial(materialId: string): Promise<void> {
    await ragClient.deleteMaterial(materialId).catch(() => undefined);
  },

  /**
   * Sync one batch of materials, in id order after `cursor`. Used by the RAG
   * service to rebuild its index in small steps (see modules/internal).
   */
  async syncBatch(cursor: string | null, limit: number) {
    const batch = await prisma.studyMaterial.findMany({
      where: cursor ? { id: { gt: cursor } } : {},
      select: { id: true },
      orderBy: { id: 'asc' },
      take: limit,
    });
    for (const m of batch) await this.syncMaterial(m.id);

    const [statuses, total] = await Promise.all([
      prisma.studyMaterial.findMany({ where: { id: { in: batch.map((m) => m.id) } }, select: { indexStatus: true } }),
      prisma.studyMaterial.count(),
    ]);
    return {
      processed: batch.length,
      indexed: statuses.filter((s) => s.indexStatus === 'INDEXED').length,
      failed: statuses.filter((s) => s.indexStatus === 'FAILED').length,
      total,
      nextCursor: batch.length === limit ? batch[batch.length - 1].id : null,
    };
  },

  /** Re-index every material of the given courses (or all courses). */
  async reindex(courseIds?: string[]) {
    const materials = await prisma.studyMaterial.findMany({
      where: courseIds ? { courseId: { in: courseIds } } : {},
      select: { id: true },
      orderBy: { createdAt: 'asc' },
    });
    for (const m of materials) await this.syncMaterial(m.id);

    const counts = await prisma.studyMaterial.groupBy({
      by: ['indexStatus'],
      where: courseIds ? { courseId: { in: courseIds } } : {},
      _count: true,
    });
    return {
      total: materials.length,
      ...Object.fromEntries(counts.map((c) => [c.indexStatus.toLowerCase(), c._count])),
    } as { total: number; indexed?: number; failed?: number; not_indexed?: number };
  },
};
