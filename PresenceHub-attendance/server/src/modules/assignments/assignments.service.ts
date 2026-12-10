// ============================================
// Assignments Service — faculty publish & review, students submit.
// Each assignment is linked to an Exam (type ASSIGNMENT) so approved marks
// appear on the student's Marks page alongside quizzes and midterms.
// ============================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/AppError.js';
import type { TokenPayload } from '../../utils/jwt.js';
import { Role } from '../../shared/index.js';
import type { AssignmentInput, ReviewSubmissionInput, UpdateAssignmentInput } from '../../shared/index.js';
import { FilesService, fileMetaSelect } from '../../services/files.service.js';
import { ragClient } from '../../services/rag.client.js';

const assignmentInclude = {
  section: {
    select: {
      id: true,
      name: true,
      academicYear: true,
      course: { select: { id: true, code: true, name: true } },
      _count: { select: { enrollments: true } },
    },
  },
  module: { select: { id: true, number: true, title: true } },
} satisfies Prisma.AssignmentInclude;

const submissionSelect = {
  id: true,
  status: true,
  attempt: true,
  isLate: true,
  submittedAt: true,
  content: true,
  marksAwarded: true,
  feedback: true,
  reviewedAt: true,
  aiReview: true,
  aiReviewedAt: true,
  file: { select: fileMetaSelect },
} satisfies Prisma.AssignmentSubmissionSelect;

async function facultyIdFor(userId: string) {
  const faculty = await prisma.faculty.findUnique({ where: { userId }, select: { id: true } });
  if (!faculty) throw AppError.notFound('Faculty profile not found');
  return faculty.id;
}

async function studentIdFor(userId: string) {
  const student = await prisma.student.findUnique({ where: { userId }, select: { id: true } });
  if (!student) throw AppError.notFound('Student profile not found');
  return student.id;
}

/** Load an assignment the faculty member owns (through its section). */
async function ownedAssignment(userId: string, assignmentId: string) {
  const facultyId = await facultyIdFor(userId);
  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, section: { facultyId } },
    include: assignmentInclude,
  });
  if (!assignment) throw AppError.notFound('Assignment not found or access denied');
  return assignment;
}

async function notifySection(sectionId: string, title: string, message: string) {
  const enrollments = await prisma.enrollment.findMany({
    where: { sectionId },
    select: { student: { select: { userId: true } } },
  });
  if (!enrollments.length) return;
  await prisma.notification.createMany({
    data: enrollments.map((e) => ({ userId: e.student.userId, title, message, type: 'ANNOUNCEMENT' as const, link: '/student/assignments' })),
  });
}

const dueLabel = (d: Date) => d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export const AssignmentsService = {
  // ================= Faculty =================

  async listForFaculty(userId: string) {
    const facultyId = await facultyIdFor(userId);
    const assignments = await prisma.assignment.findMany({
      where: { section: { facultyId } },
      include: assignmentInclude,
      orderBy: { dueDate: 'desc' },
    });
    const counts = await prisma.assignmentSubmission.groupBy({
      by: ['assignmentId', 'status'],
      where: { assignmentId: { in: assignments.map((a) => a.id) } },
      _count: true,
    });
    return assignments.map((a) => {
      const byStatus = Object.fromEntries(counts.filter((c) => c.assignmentId === a.id).map((c) => [c.status, c._count]));
      const submitted = Object.values(byStatus).reduce((s, n) => s + n, 0);
      return { ...a, stats: { enrolled: a.section._count.enrollments, submitted, ...byStatus } };
    });
  },

  async create(userId: string, input: AssignmentInput) {
    const facultyId = await facultyIdFor(userId);
    const section = await prisma.section.findFirst({ where: { id: input.sectionId, facultyId }, select: { id: true, courseId: true } });
    if (!section) throw AppError.forbidden('Section not found or access denied');
    if (input.moduleId) {
      const mod = await prisma.courseModule.findFirst({ where: { id: input.moduleId, courseId: section.courseId } });
      if (!mod) throw AppError.badRequest('The selected module does not belong to this course');
    }
    if (input.status === 'PUBLISHED' && input.dueDate.getTime() <= Date.now()) {
      throw AppError.badRequest('The due date must be in the future');
    }

    const assignment = await prisma.$transaction(async (tx) => {
      const exam = await tx.exam.create({
        data: {
          courseId: section.courseId,
          sectionId: section.id,
          name: `Assignment: ${input.title}`.slice(0, 200),
          type: 'ASSIGNMENT',
          maxMarks: input.maxMarks,
          date: input.dueDate,
        },
      });
      return tx.assignment.create({
        data: {
          sectionId: section.id,
          moduleId: input.moduleId ?? null,
          createdById: userId,
          examId: exam.id,
          title: input.title,
          description: input.description,
          instructions: input.instructions,
          maxMarks: input.maxMarks,
          dueDate: input.dueDate,
          allowLate: input.allowLate,
          status: input.status,
        },
        include: assignmentInclude,
      });
    });

    if (assignment.status === 'PUBLISHED') {
      await notifySection(
        section.id,
        `New assignment: ${assignment.title}`,
        `${assignment.section.course.code} — due ${dueLabel(assignment.dueDate)}. Max marks ${assignment.maxMarks}.`
      );
    }
    return assignment;
  },

  async update(userId: string, assignmentId: string, input: UpdateAssignmentInput) {
    const existing = await ownedAssignment(userId, assignmentId);
    if (input.moduleId) {
      const mod = await prisma.courseModule.findFirst({ where: { id: input.moduleId, courseId: existing.section.course.id } });
      if (!mod) throw AppError.badRequest('The selected module does not belong to this course');
    }
    if (input.maxMarks !== undefined) {
      const over = await prisma.assignmentSubmission.count({ where: { assignmentId, marksAwarded: { gt: input.maxMarks } } });
      if (over) throw AppError.conflict(`${over} submission(s) already have more than ${input.maxMarks} marks`);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const a = await tx.assignment.update({ where: { id: assignmentId }, data: input, include: assignmentInclude });
      if (a.examId) {
        await tx.exam.update({
          where: { id: a.examId },
          data: { name: `Assignment: ${a.title}`.slice(0, 200), maxMarks: a.maxMarks, date: a.dueDate },
        });
      }
      return a;
    });

    if (existing.status === 'DRAFT' && updated.status === 'PUBLISHED') {
      await notifySection(
        updated.section.id,
        `New assignment: ${updated.title}`,
        `${updated.section.course.code} — due ${dueLabel(updated.dueDate)}. Max marks ${updated.maxMarks}.`
      );
    }
    return updated;
  },

  async remove(userId: string, assignmentId: string) {
    const existing = await ownedAssignment(userId, assignmentId);
    const files = await prisma.assignmentSubmission.findMany({ where: { assignmentId, fileId: { not: null } }, select: { fileId: true } });
    await prisma.$transaction(async (tx) => {
      await tx.assignment.delete({ where: { id: assignmentId } });
      if (existing.examId) await tx.exam.delete({ where: { id: existing.examId } });
      const ids = files.map((f) => f.fileId!).filter(Boolean);
      if (ids.length) await tx.storedFile.deleteMany({ where: { id: { in: ids } } });
    });
  },

  /** Full roster for an assignment: every enrolled student with their submission (if any). */
  async listSubmissions(userId: string, assignmentId: string) {
    const assignment = await ownedAssignment(userId, assignmentId);
    const [enrollments, submissions] = await Promise.all([
      prisma.enrollment.findMany({
        where: { sectionId: assignment.section.id },
        select: {
          student: {
            select: { id: true, rollNumber: true, user: { select: { firstName: true, lastName: true, email: true, avatarUrl: true } } },
          },
        },
        orderBy: { student: { rollNumber: 'asc' } },
      }),
      prisma.assignmentSubmission.findMany({ where: { assignmentId }, select: { ...submissionSelect, studentId: true } }),
    ]);
    const byStudent = new Map(submissions.map((s) => [s.studentId, s]));
    return {
      assignment,
      roster: enrollments.map(({ student }) => ({ student, submission: byStudent.get(student.id) ?? null })),
    };
  },

  async ownedSubmission(userId: string, submissionId: string) {
    const facultyId = await facultyIdFor(userId);
    const submission = await prisma.assignmentSubmission.findFirst({
      where: { id: submissionId, assignment: { section: { facultyId } } },
      include: {
        file: true,
        student: { select: { userId: true } },
        assignment: { include: assignmentInclude },
      },
    });
    if (!submission) throw AppError.notFound('Submission not found or access denied');
    return submission;
  },

  /** RAG-assisted evaluation against the course's study materials. Advisory only. */
  async aiReview(userId: string, submissionId: string) {
    const submission = await this.ownedSubmission(userId, submissionId);
    const { assignment } = submission;
    const review = await ragClient.review(
      {
        courseId: assignment.section.course.id,
        courseName: `${assignment.section.course.code} — ${assignment.section.course.name}`,
        moduleTitle: assignment.module ? `Module ${assignment.module.number}: ${assignment.module.title}` : null,
        assignmentTitle: assignment.title,
        assignmentDescription: assignment.description,
        instructions: assignment.instructions,
        maxMarks: assignment.maxMarks,
        submissionText: submission.content,
      },
      submission.file ? { fileName: submission.file.fileName, mimeType: submission.file.mimeType, data: submission.file.data } : null
    );
    return prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: { aiReview: review as unknown as Prisma.InputJsonValue, aiReviewedAt: new Date() },
      select: submissionSelect,
    });
  },

  async review(userId: string, submissionId: string, input: ReviewSubmissionInput) {
    const submission = await this.ownedSubmission(userId, submissionId);
    const { assignment } = submission;
    if (input.marksAwarded !== undefined && input.marksAwarded > assignment.maxMarks) {
      throw AppError.badRequest(`Marks cannot exceed ${assignment.maxMarks}`);
    }
    const marks = input.status === 'RESUBMIT' ? null : input.marksAwarded ?? (input.status === 'REJECTED' ? 0 : null);

    const updated = await prisma.$transaction(async (tx) => {
      const s = await tx.assignmentSubmission.update({
        where: { id: submissionId },
        data: {
          status: input.status,
          marksAwarded: marks,
          feedback: input.feedback ?? null,
          reviewedById: userId,
          reviewedAt: new Date(),
        },
        select: submissionSelect,
      });
      // Keep the linked exam mark in step with the decision.
      if (assignment.examId) {
        if (marks === null) {
          await tx.mark.deleteMany({ where: { examId: assignment.examId, studentId: submission.studentId } });
        } else {
          await tx.mark.upsert({
            where: { studentId_examId: { studentId: submission.studentId, examId: assignment.examId } },
            update: { obtainedMarks: marks, remarks: input.feedback?.slice(0, 500) ?? null },
            create: { studentId: submission.studentId, examId: assignment.examId, obtainedMarks: marks, remarks: input.feedback?.slice(0, 500) ?? null },
          });
        }
      }
      return s;
    });

    const verb = { APPROVED: 'approved', REJECTED: 'not accepted', RESUBMIT: 'returned for resubmission' }[input.status];
    await prisma.notification.create({
      data: {
        userId: submission.student.userId,
        title: `Assignment ${verb}: ${assignment.title}`,
        message:
          input.status === 'RESUBMIT'
            ? 'Your teacher asked you to revise and resubmit. See their feedback on the Assignments page.'
            : `Marks: ${marks ?? '—'} / ${assignment.maxMarks}.${input.feedback ? ' Feedback is available on the Assignments page.' : ''}`,
        type: input.status === 'APPROVED' ? 'INFO' : 'WARNING',
        link: '/student/assignments',
      },
    });
    return updated;
  },

  // ================= Student =================

  async listForStudent(userId: string) {
    const studentId = await studentIdFor(userId);
    const enrollments = await prisma.enrollment.findMany({ where: { studentId }, select: { sectionId: true } });
    const assignments = await prisma.assignment.findMany({
      where: { sectionId: { in: enrollments.map((e) => e.sectionId) }, status: { in: ['PUBLISHED', 'CLOSED'] } },
      include: {
        ...assignmentInclude,
        createdBy: { select: { firstName: true, lastName: true } },
        submissions: { where: { studentId }, select: { ...submissionSelect, aiReview: false, aiReviewedAt: false } },
      },
      orderBy: { dueDate: 'asc' },
    });
    const now = Date.now();
    return assignments.map(({ submissions, ...a }) => {
      const submission = submissions[0] ?? null;
      const open = a.status === 'PUBLISHED' && (a.allowLate || a.dueDate.getTime() > now);
      const editable = !submission || submission.status === 'SUBMITTED' || submission.status === 'RESUBMIT';
      return { ...a, submission, canSubmit: open && editable };
    });
  },

  async submit(userId: string, assignmentId: string, content: string | undefined, file?: Express.Multer.File) {
    const studentId = await studentIdFor(userId);
    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, status: 'PUBLISHED', section: { enrollments: { some: { studentId } } } },
    });
    if (!assignment) throw AppError.notFound('Assignment not found or not open for submission');

    const late = assignment.dueDate.getTime() < Date.now();
    if (late && !assignment.allowLate) throw AppError.badRequest('The due date has passed and late submissions are not accepted');

    const existing = await prisma.assignmentSubmission.findUnique({
      where: { assignmentId_studentId: { assignmentId, studentId } },
    });
    if (existing && (existing.status === 'APPROVED' || existing.status === 'REJECTED')) {
      throw AppError.conflict('This submission has already been graded');
    }
    if (!content && !file && !existing?.fileId) throw AppError.badRequest('Write your answer or attach a file');

    return prisma.$transaction(async (tx) => {
      const stored = file ? await FilesService.save(file, tx) : null;
      const data = {
        content: content ?? null,
        ...(stored ? { fileId: stored.id } : {}),
        status: 'SUBMITTED' as const,
        isLate: late,
        submittedAt: new Date(),
        aiReview: Prisma.DbNull,
        aiReviewedAt: null,
      };
      const saved = existing
        ? await tx.assignmentSubmission.update({
            where: { id: existing.id },
            data: { ...data, attempt: existing.status === 'RESUBMIT' ? existing.attempt + 1 : existing.attempt },
            select: submissionSelect,
          })
        : await tx.assignmentSubmission.create({ data: { ...data, assignmentId, studentId }, select: submissionSelect });
      if (stored && existing?.fileId) await tx.storedFile.delete({ where: { id: existing.fileId } }).catch(() => undefined);
      return saved;
    });
  },

  // ================= Shared =================

  async getSubmissionFileId(user: TokenPayload, submissionId: string) {
    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: submissionId },
      select: { fileId: true, student: { select: { userId: true } }, assignment: { select: { section: { select: { facultyId: true } } } } },
    });
    if (!submission?.fileId) throw AppError.notFound('This submission has no file');
    if (user.role === Role.STUDENT && submission.student.userId === user.userId) return submission.fileId;
    if (user.role === Role.FACULTY) {
      const facultyId = await facultyIdFor(user.userId);
      if (submission.assignment.section.facultyId === facultyId) return submission.fileId;
    }
    throw AppError.forbidden('You do not have access to this file');
  },
};
