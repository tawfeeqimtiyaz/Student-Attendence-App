// ============================================
// Courses Service — syllabus modules, textbooks & study materials
// ============================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/AppError.js';
import type { TokenPayload } from '../../utils/jwt.js';
import { Role } from '../../shared/index.js';
import type { CourseModuleInput, StudyMaterialInput, TextbookInput } from '../../shared/index.js';
import { getCourseAccess, requireCourseManage, requireCourseView, visibleMaterialsWhere } from '../../services/access.service.js';
import { FilesService, fileMetaSelect } from '../../services/files.service.js';
import { KnowledgeBase } from '../../services/knowledgeBase.service.js';
import { ragClient } from '../../services/rag.client.js';

const sectionSelect = {
  id: true,
  name: true,
  academicYear: true,
  semester: true,
  faculty: { select: { user: { select: { firstName: true, lastName: true } } } },
} as const;

const materialInclude = {
  module: { select: { id: true, number: true, title: true } },
  section: { select: { id: true, name: true, academicYear: true } },
  uploadedBy: { select: { firstName: true, lastName: true } },
  file: { select: fileMetaSelect },
} satisfies Prisma.StudyMaterialInclude;

function isUniqueViolation(err: unknown) {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
}

export const CoursesService = {
  // ---- Catalogue ----

  async listCourses(user: TokenPayload) {
    let where: Prisma.CourseWhereInput = {};
    let teachingIds = new Set<string>();
    let materialWhere: Prisma.StudyMaterialWhereInput = {};

    if (user.role === Role.STUDENT) {
      const student = await prisma.student.findUnique({ where: { userId: user.userId }, select: { id: true } });
      if (!student) throw AppError.notFound('Student profile not found');
      const enrollments = await prisma.enrollment.findMany({ where: { studentId: student.id }, select: { sectionId: true } });
      const sectionIds = enrollments.map((e) => e.sectionId);
      where = { sections: { some: { id: { in: sectionIds } } } };
      materialWhere = { isPublished: true, OR: [{ sectionId: null }, { sectionId: { in: sectionIds } }] };
    } else if (user.role === Role.FACULTY) {
      const faculty = await prisma.faculty.findUnique({ where: { userId: user.userId }, select: { id: true, departmentId: true } });
      if (!faculty) throw AppError.notFound('Faculty profile not found');
      const sections = await prisma.section.findMany({ where: { facultyId: faculty.id }, select: { courseId: true } });
      teachingIds = new Set(sections.map((s) => s.courseId));
      where = { OR: [{ id: { in: [...teachingIds] } }, { departmentId: faculty.departmentId }] };
    }

    const courses = await prisma.course.findMany({
      where,
      orderBy: [{ semester: 'asc' }, { code: 'asc' }],
      include: {
        department: { select: { name: true, code: true } },
        sections: { select: sectionSelect, orderBy: { name: 'asc' } },
        _count: { select: { modules: true, textbooks: true, materials: { where: materialWhere } } },
      },
    });

    return courses.map(({ _count, ...c }) => ({
      ...c,
      counts: { modules: _count.modules, textbooks: _count.textbooks, materials: _count.materials },
      teaching: user.role === Role.ADMIN || teachingIds.has(c.id),
      canManage: user.role === Role.ADMIN || teachingIds.has(c.id),
    }));
  },

  async getCourse(user: TokenPayload, courseId: string) {
    const access = await requireCourseView(user, courseId);
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        department: { select: { name: true, code: true } },
        sections: { select: sectionSelect, orderBy: { name: 'asc' } },
        modules: { orderBy: { number: 'asc' } },
        textbooks: { orderBy: [{ kind: 'asc' }, { title: 'asc' }] },
        materials: { where: visibleMaterialsWhere(access), include: materialInclude, orderBy: [{ createdAt: 'asc' }] },
      },
    });
    if (!course) throw AppError.notFound('Course not found');

    // Faculty may target their own sections; admins any section.
    const manageableSectionIds = user.role === Role.ADMIN ? course.sections.map((s) => s.id) : access.ownSectionIds;
    return { ...course, canManage: access.canManage, manageableSectionIds };
  },

  // ---- Modules ----

  async createModule(user: TokenPayload, courseId: string, input: CourseModuleInput) {
    await requireCourseManage(user, courseId);
    try {
      return await prisma.courseModule.create({ data: { ...input, courseId } });
    } catch (err) {
      if (isUniqueViolation(err)) throw AppError.conflict(`Module ${input.number} already exists for this course`);
      throw err;
    }
  },

  async updateModule(user: TokenPayload, moduleId: string, input: Partial<CourseModuleInput>) {
    const mod = await prisma.courseModule.findUnique({ where: { id: moduleId }, select: { courseId: true } });
    if (!mod) throw AppError.notFound('Module not found');
    await requireCourseManage(user, mod.courseId);
    try {
      const updated = await prisma.courseModule.update({ where: { id: moduleId }, data: input });
      // Module titles are stored with indexed chunks — refresh them.
      if (input.title || input.number) await this.reindexWhere({ moduleId });
      return updated;
    } catch (err) {
      if (isUniqueViolation(err)) throw AppError.conflict(`Module ${input.number} already exists for this course`);
      throw err;
    }
  },

  async deleteModule(user: TokenPayload, moduleId: string) {
    const mod = await prisma.courseModule.findUnique({ where: { id: moduleId }, select: { courseId: true } });
    if (!mod) throw AppError.notFound('Module not found');
    await requireCourseManage(user, mod.courseId);
    const affected = await prisma.studyMaterial.findMany({ where: { moduleId }, select: { id: true } });
    await prisma.courseModule.delete({ where: { id: moduleId } });
    for (const m of affected) await KnowledgeBase.syncMaterial(m.id);
  },

  // ---- Textbooks ----

  async createTextbook(user: TokenPayload, courseId: string, input: TextbookInput) {
    await requireCourseManage(user, courseId);
    return prisma.textbook.create({ data: { ...input, courseId } });
  },

  async updateTextbook(user: TokenPayload, textbookId: string, input: Partial<TextbookInput>) {
    const book = await prisma.textbook.findUnique({ where: { id: textbookId }, select: { courseId: true } });
    if (!book) throw AppError.notFound('Textbook not found');
    await requireCourseManage(user, book.courseId);
    return prisma.textbook.update({ where: { id: textbookId }, data: input });
  },

  async deleteTextbook(user: TokenPayload, textbookId: string) {
    const book = await prisma.textbook.findUnique({ where: { id: textbookId }, select: { courseId: true } });
    if (!book) throw AppError.notFound('Textbook not found');
    await requireCourseManage(user, book.courseId);
    await prisma.textbook.delete({ where: { id: textbookId } });
  },

  // ---- Study materials ----

  async assertMaterialTargets(user: TokenPayload, courseId: string, moduleId?: string | null, sectionId?: string | null) {
    const access = await requireCourseManage(user, courseId);
    if (moduleId) {
      const mod = await prisma.courseModule.findFirst({ where: { id: moduleId, courseId }, select: { id: true } });
      if (!mod) throw AppError.badRequest('The selected module does not belong to this course');
    }
    if (sectionId) {
      const section = await prisma.section.findFirst({ where: { id: sectionId, courseId }, select: { id: true } });
      if (!section) throw AppError.badRequest('The selected section does not belong to this course');
      if (user.role === Role.FACULTY && !access.ownSectionIds.includes(sectionId)) {
        throw AppError.forbidden('You can only target sections you teach');
      }
    }
  },

  async createMaterial(user: TokenPayload, courseId: string, input: StudyMaterialInput, file?: Express.Multer.File) {
    await this.assertMaterialTargets(user, courseId, input.moduleId, input.sectionId);
    if (!input.content && !input.externalUrl && !file) {
      throw AppError.badRequest('Add notes text, a link or a file');
    }

    const material = await prisma.$transaction(async (tx) => {
      const stored = file ? await FilesService.save(file, tx) : null;
      return tx.studyMaterial.create({
        data: {
          courseId,
          moduleId: input.moduleId ?? null,
          sectionId: input.sectionId ?? null,
          uploadedById: user.userId,
          fileId: stored?.id ?? null,
          title: input.title,
          description: input.description,
          type: input.type,
          content: input.content,
          externalUrl: input.externalUrl,
          isPublished: input.isPublished,
        },
      });
    });

    await KnowledgeBase.syncMaterial(material.id);
    return prisma.studyMaterial.findUniqueOrThrow({ where: { id: material.id }, include: materialInclude });
  },

  async updateMaterial(user: TokenPayload, materialId: string, input: Partial<StudyMaterialInput>, file?: Express.Multer.File) {
    const existing = await prisma.studyMaterial.findUnique({ where: { id: materialId } });
    if (!existing) throw AppError.notFound('Study material not found');
    await this.assertMaterialTargets(user, existing.courseId, input.moduleId, input.sectionId);

    await prisma.$transaction(async (tx) => {
      const stored = file ? await FilesService.save(file, tx) : null;
      await tx.studyMaterial.update({
        where: { id: materialId },
        data: {
          ...input,
          ...(stored ? { fileId: stored.id } : {}),
        },
      });
      if (stored && existing.fileId) await tx.storedFile.delete({ where: { id: existing.fileId } }).catch(() => undefined);
    });

    await KnowledgeBase.syncMaterial(materialId);
    return prisma.studyMaterial.findUniqueOrThrow({ where: { id: materialId }, include: materialInclude });
  },

  async deleteMaterial(user: TokenPayload, materialId: string) {
    const existing = await prisma.studyMaterial.findUnique({ where: { id: materialId } });
    if (!existing) throw AppError.notFound('Study material not found');
    await requireCourseManage(user, existing.courseId);
    await prisma.studyMaterial.delete({ where: { id: materialId } });
    if (existing.fileId) await prisma.storedFile.delete({ where: { id: existing.fileId } }).catch(() => undefined);
    await KnowledgeBase.removeMaterial(materialId);
  },

  async getMaterialFileId(user: TokenPayload, materialId: string) {
    const material = await prisma.studyMaterial.findUnique({
      where: { id: materialId },
      select: { courseId: true, fileId: true, isPublished: true, sectionId: true },
    });
    if (!material?.fileId) throw AppError.notFound('This material has no file');
    const access = await requireCourseView(user, material.courseId);
    const visible = await prisma.studyMaterial.count({ where: { id: materialId, ...visibleMaterialsWhere(access) } });
    if (!visible) throw AppError.forbidden('You do not have access to this file');
    return material.fileId;
  },

  // ---- Knowledge base ----

  async reindexWhere(where: Prisma.StudyMaterialWhereInput) {
    const items = await prisma.studyMaterial.findMany({ where, select: { id: true } });
    for (const m of items) await KnowledgeBase.syncMaterial(m.id);
  },

  async reindexCourse(user: TokenPayload, courseId: string) {
    await requireCourseManage(user, courseId);
    return KnowledgeBase.reindex([courseId]);
  },

  /**
   * Rebuild everything. When the RAG service can pull materials from this API
   * (PRESENCEHUB_API_URL set, e.g. on Hugging Face Spaces) it rebuilds in the
   * background in small batches — safe under serverless time limits. Otherwise
   * (local development) materials are pushed one by one in this request.
   */
  async reindexAll() {
    const total = await prisma.studyMaterial.count();
    try {
      const res = await ragClient.sync();
      return { total, background: true, started: res.started };
    } catch (err) {
      if (!(err instanceof AppError) || err.statusCode !== 409) throw err;
    }
    return KnowledgeBase.reindex();
  },

  async knowledgeBaseStatus(user: TokenPayload) {
    const where: Prisma.StudyMaterialWhereInput = {};
    if (user.role === Role.FACULTY) {
      const faculty = await prisma.faculty.findUnique({ where: { userId: user.userId }, select: { id: true } });
      where.course = { sections: { some: { facultyId: faculty?.id ?? '' } } };
    }
    const [service, counts] = await Promise.all([
      ragClient.health().catch((err: Error) => ({ status: 'unavailable', error: err.message })),
      prisma.studyMaterial.groupBy({ by: ['indexStatus'], where, _count: true }),
    ]);
    return {
      service,
      materials: Object.fromEntries(counts.map((c) => [c.indexStatus, c._count])),
    };
  },

  getCourseAccess,
};
