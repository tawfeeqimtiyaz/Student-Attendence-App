// ============================================
// Study Assistant Service — course-scoped RAG chat.
// Conversation history lives in PostgreSQL; the Python LangGraph service is
// stateless and receives the recent turns with every question.
// ============================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/AppError.js';
import type { TokenPayload } from '../../utils/jwt.js';
import type { AssistantChatInput } from '../../shared/index.js';
import { requireCourseView } from '../../services/access.service.js';
import { ragClient } from '../../services/rag.client.js';

const HISTORY_TURNS = 8;

const threadSelect = {
  id: true,
  title: true,
  createdAt: true,
  updatedAt: true,
  course: { select: { id: true, code: true, name: true } },
  module: { select: { id: true, number: true, title: true } },
  _count: { select: { messages: true } },
} satisfies Prisma.ChatThreadSelect;

async function ownedThread(userId: string, threadId: string) {
  const thread = await prisma.chatThread.findFirst({ where: { id: threadId, userId }, select: { id: true, courseId: true } });
  if (!thread) throw AppError.notFound('Conversation not found');
  return thread;
}

export const AssistantService = {
  async status() {
    try {
      const health = await ragClient.health();
      return { available: health.status === 'ok' && health.llmConfigured && health.embeddingsConfigured, ...health };
    } catch (err) {
      // A hosted service that was asleep (e.g. a Hugging Face Space) answers slowly or with a 503
      // while it wakes up; the first chat request will reach it once it is up.
      const message = (err as Error).message ?? '';
      const waking = message.includes('starting up') || message.includes('took too long');
      return { available: false, status: waking ? 'starting' : 'unavailable' };
    }
  },

  async listThreads(userId: string, courseId?: string) {
    return prisma.chatThread.findMany({
      where: { userId, ...(courseId ? { courseId } : {}) },
      select: threadSelect,
      orderBy: { updatedAt: 'desc' },
      take: 50,
    });
  },

  async getThread(userId: string, threadId: string) {
    await ownedThread(userId, threadId);
    return prisma.chatThread.findUniqueOrThrow({
      where: { id: threadId },
      select: {
        ...threadSelect,
        messages: { orderBy: { createdAt: 'asc' }, select: { id: true, role: true, content: true, sources: true, createdAt: true } },
      },
    });
  },

  async deleteThread(userId: string, threadId: string) {
    await ownedThread(userId, threadId);
    await prisma.chatThread.delete({ where: { id: threadId } });
  },

  async chat(user: TokenPayload, input: AssistantChatInput) {
    const access = await requireCourseView(user, input.courseId);
    const course = await prisma.course.findUniqueOrThrow({ where: { id: input.courseId }, select: { id: true, code: true, name: true } });

    let thread = input.threadId ? await ownedThread(user.userId, input.threadId) : null;
    if (thread && thread.courseId !== input.courseId) throw AppError.badRequest('This conversation belongs to another course');

    const moduleId = input.moduleId ?? null;
    const mod = moduleId
      ? await prisma.courseModule.findFirst({ where: { id: moduleId, courseId: course.id }, select: { id: true, number: true, title: true } })
      : null;
    if (moduleId && !mod) throw AppError.badRequest('The selected module does not belong to this course');

    const history = thread
      ? (
          await prisma.chatMessage.findMany({
            where: { threadId: thread.id },
            orderBy: { createdAt: 'desc' },
            take: HISTORY_TURNS,
            select: { role: true, content: true },
          })
        )
          .reverse()
          .map((m) => ({ role: m.role === 'USER' ? ('user' as const) : ('assistant' as const), content: m.content }))
      : [];

    // Ask first: if the service fails, nothing is stored and the student can retry.
    const result = await ragClient.chat({
      question: input.message,
      courseId: course.id,
      courseCode: course.code,
      courseName: course.name,
      moduleId: mod?.id ?? null,
      moduleTitle: mod ? `Module ${mod.number}: ${mod.title}` : null,
      sectionIds: access.canManage ? undefined : access.visibleSectionIds,
      history,
    });

    return prisma.$transaction(async (tx) => {
      if (!thread) {
        const title = input.message.length > 70 ? `${input.message.slice(0, 67).trimEnd()}…` : input.message;
        thread = await tx.chatThread.create({
          data: { userId: user.userId, courseId: course.id, moduleId: mod?.id ?? null, title },
          select: { id: true, courseId: true },
        });
      } else {
        await tx.chatThread.update({ where: { id: thread.id }, data: { moduleId: mod?.id ?? null } });
      }
      const userMessage = await tx.chatMessage.create({
        data: { threadId: thread.id, role: 'USER', content: input.message },
        select: { id: true, role: true, content: true, sources: true, createdAt: true },
      });
      const assistantMessage = await tx.chatMessage.create({
        data: {
          threadId: thread.id,
          role: 'ASSISTANT',
          content: result.answer,
          sources: { items: result.sources, route: result.route, grounded: result.grounded } as unknown as Prisma.InputJsonValue,
        },
        select: { id: true, role: true, content: true, sources: true, createdAt: true },
      });
      return { threadId: thread.id, userMessage, assistantMessage };
    });
  },
};
