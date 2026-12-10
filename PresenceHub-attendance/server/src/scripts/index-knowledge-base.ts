// ============================================
// Build / rebuild the study-assistant knowledge base.
// Sends every study material to the RAG service for chunking + embedding.
// Usage:  npm run rag:index               (all courses)
//         npm run rag:index -- CS201 IT301 (selected course codes)
// ============================================

import { prisma } from '../config/database.js';
import { KnowledgeBase } from '../services/knowledgeBase.service.js';
import { ragClient } from '../services/rag.client.js';

async function main() {
  const codes = process.argv.slice(2).map((c) => c.toUpperCase());

  const health = await ragClient.health().catch((err: Error) => {
    throw new Error(`RAG service is not reachable (${err.message}). Start it first: npm run dev:rag`);
  });
  if (!health.embeddingsConfigured) throw new Error('RAG service has no NVIDIA_API_KEY configured.');

  const courses = await prisma.course.findMany({
    where: codes.length ? { code: { in: codes } } : {},
    select: { id: true, code: true },
    orderBy: { code: 'asc' },
  });
  if (!courses.length) throw new Error('No matching courses found.');

  for (const course of courses) {
    const result = await KnowledgeBase.reindex([course.id]);
    console.log(`📚 ${course.code}: ${result.indexed ?? 0}/${result.total} indexed${result.failed ? `, ${result.failed} failed` : ''}`);
  }

  const failed = await prisma.studyMaterial.findMany({
    where: { indexStatus: 'FAILED', courseId: { in: courses.map((c) => c.id) } },
    select: { title: true, indexError: true },
    take: 10,
  });
  for (const f of failed) console.warn(`   ⚠️  ${f.title}: ${f.indexError}`);
  const after = await ragClient.health();
  console.log(`\n✅ Knowledge base ready — ${after.chunks} chunks in Chroma (FAISS indexes are built in memory on demand).`);
}

main()
  .catch((err) => {
    console.error(`❌ ${(err as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
