// ============================================
// Learning content seed — modules, textbooks, study materials and a
// sample assignment (with two sample submissions) for every course.
//
// Runs as part of `npm run db:seed`, or on its own for a database that was
// seeded before these features existed:  npm run db:seed:learning
// Courses that already have modules are skipped, so it is safe to re-run.
// ============================================

import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';
import { CURRICULUM } from './curriculum/index.js';

const DAY = 24 * 60 * 60 * 1000;

export async function seedLearning(prisma: PrismaClient) {
  let seeded = 0;
  for (const c of CURRICULUM) {
    const course = await prisma.course.findUnique({
      where: { code: c.code },
      include: {
        sections: {
          include: {
            faculty: { select: { userId: true } },
            enrollments: { select: { studentId: true }, orderBy: { student: { rollNumber: 'asc' } }, take: 2 },
          },
        },
      },
    });
    if (!course) {
      console.warn(`⚠️  Course ${c.code} not found — skipped`);
      continue;
    }
    if (await prisma.courseModule.count({ where: { courseId: course.id } })) {
      console.log(`↷  ${c.code}: learning content already present — skipped`);
      continue;
    }

    const uploaderId = course.sections[0]?.faculty.userId ?? null;

    await prisma.$transaction(async (tx) => {
      if (!course.description) await tx.course.update({ where: { id: course.id }, data: { description: c.description } });

      // ---- Modules + module notes ----
      const moduleIds = new Map<number, string>();
      for (const m of c.modules) {
        const mod = await tx.courseModule.create({
          data: { courseId: course.id, number: m.number, title: m.title, description: m.description, topics: m.topics, hours: m.hours },
        });
        moduleIds.set(m.number, mod.id);
        await tx.studyMaterial.create({
          data: {
            courseId: course.id,
            moduleId: mod.id,
            uploadedById: uploaderId,
            title: `Module ${m.number} notes — ${m.title}`,
            description: m.description,
            type: 'NOTES',
            content: m.notes,
          },
        });
      }

      // ---- Textbooks ----
      await tx.textbook.createMany({ data: c.textbooks.map((b) => ({ ...b, courseId: course.id })) });

      // ---- Question bank + reference links ----
      await tx.studyMaterial.create({
        data: {
          courseId: course.id,
          uploadedById: uploaderId,
          title: `${c.code} question bank`,
          description: 'Short- and long-answer questions covering every module — use them for exam preparation.',
          type: 'QUESTION_BANK',
          content: c.questionBank,
        },
      });
      for (const link of c.links) {
        await tx.studyMaterial.create({
          data: {
            courseId: course.id,
            uploadedById: uploaderId,
            title: link.title,
            description: link.description,
            type: 'REFERENCE_LINK',
            externalUrl: link.url,
          },
        });
      }

      // ---- Sample assignment per section, with two sample submissions ----
      const a = c.assignment;
      for (const section of course.sections) {
        const dueDate = new Date(Date.now() + 10 * DAY);
        const exam = await tx.exam.create({
          data: { courseId: course.id, sectionId: section.id, name: `Assignment: ${a.title}`, type: 'ASSIGNMENT', maxMarks: a.maxMarks, date: dueDate },
        });
        const assignment = await tx.assignment.create({
          data: {
            sectionId: section.id,
            moduleId: moduleIds.get(a.moduleNumber) ?? null,
            createdById: section.faculty.userId,
            examId: exam.id,
            title: a.title,
            description: a.description,
            instructions: a.instructions,
            maxMarks: a.maxMarks,
            dueDate,
            status: 'PUBLISHED',
          },
        });
        for (const [i, enrollment] of section.enrollments.entries()) {
          await tx.assignmentSubmission.create({
            data: {
              assignmentId: assignment.id,
              studentId: enrollment.studentId,
              content: a.sampleAnswers[i],
              submittedAt: new Date(Date.now() - (i + 1) * DAY),
            },
          });
        }
      }
    }, { timeout: 60_000 });

    seeded++;
    console.log(`✅ ${c.code}: ${c.modules.length} modules, ${c.textbooks.length} books, ${c.modules.length + 1 + c.links.length} materials, assignment for ${course.sections.length} section(s)`);
  }
  console.log(`\n📚 Learning content seeded for ${seeded} course(s).`);
  if (seeded) console.log('   Next: start the RAG service, then run `npm run rag:index` to build the study-assistant knowledge base.');
}

// ---- Standalone: npm run db:seed:learning ----
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const prisma = new PrismaClient();
  seedLearning(prisma)
    .catch((err) => {
      console.error('❌ Learning seed failed:', err);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
