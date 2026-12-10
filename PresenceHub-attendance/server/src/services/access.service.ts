// ============================================
// Course access — who may view / manage a course's learning content
//   ADMIN   → view + manage every course
//   FACULTY → manage courses they teach (own a section of), view their department's courses
//   STUDENT → view courses they are enrolled in (section-scoped materials only for their sections)
// ============================================

import { prisma } from '../config/database.js';
import { AppError } from '../utils/AppError.js';
import type { TokenPayload } from '../utils/jwt.js';
import { Role } from '../shared/index.js';

export interface CourseAccess {
  courseId: string;
  canView: boolean;
  canManage: boolean;
  /** Sections whose section-specific materials this user may see (undefined = all). */
  visibleSectionIds?: string[];
  /** Sections this faculty member teaches for the course. */
  ownSectionIds: string[];
}

export async function getCourseAccess(user: TokenPayload, courseId: string): Promise<CourseAccess> {
  const course = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true, departmentId: true } });
  if (!course) throw AppError.notFound('Course not found');

  if (user.role === Role.ADMIN) {
    return { courseId, canView: true, canManage: true, ownSectionIds: [] };
  }

  if (user.role === Role.FACULTY) {
    const faculty = await prisma.faculty.findUnique({ where: { userId: user.userId }, select: { id: true, departmentId: true } });
    if (!faculty) throw AppError.notFound('Faculty profile not found');
    const sections = await prisma.section.findMany({ where: { courseId, facultyId: faculty.id }, select: { id: true } });
    const teaches = sections.length > 0;
    return {
      courseId,
      canView: teaches || faculty.departmentId === course.departmentId,
      canManage: teaches,
      ownSectionIds: sections.map((s) => s.id),
    };
  }

  const student = await prisma.student.findUnique({ where: { userId: user.userId }, select: { id: true } });
  if (!student) throw AppError.notFound('Student profile not found');
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: student.id, section: { courseId } },
    select: { sectionId: true },
  });
  const sectionIds = enrollments.map((e) => e.sectionId);
  return { courseId, canView: sectionIds.length > 0, canManage: false, visibleSectionIds: sectionIds, ownSectionIds: [] };
}

export async function requireCourseView(user: TokenPayload, courseId: string) {
  const access = await getCourseAccess(user, courseId);
  if (!access.canView) throw AppError.forbidden('You do not have access to this course');
  return access;
}

export async function requireCourseManage(user: TokenPayload, courseId: string) {
  const access = await getCourseAccess(user, courseId);
  if (!access.canManage) throw AppError.forbidden('Only faculty teaching this course can change its content');
  return access;
}

/** Prisma filter for materials a user may see in a course. */
export function visibleMaterialsWhere(access: CourseAccess) {
  if (access.canManage) return { courseId: access.courseId };
  return {
    courseId: access.courseId,
    isPublished: true,
    ...(access.visibleSectionIds
      ? { OR: [{ sectionId: null }, { sectionId: { in: access.visibleSectionIds } }] }
      : {}),
  };
}
