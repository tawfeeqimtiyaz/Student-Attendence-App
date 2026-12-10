// ============================================
// Learning — Zod schemas (course content, assignments, assistant)
// Multipart forms send every field as a string, so empty strings become
// `undefined` and booleans accept "true"/"false".
// ============================================

import { z } from 'zod';
import { AssignmentStatus, MaterialType, SubmissionStatus, TextbookKind } from '../constants/learning.js';

const blankToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const optionalText = (max: number) => z.preprocess(blankToUndefined, z.string().trim().max(max).optional());
const optionalId = z.preprocess(blankToUndefined, z.string().uuid().optional().nullable());
const optionalUrl = z.preprocess(blankToUndefined, z.string().trim().url('Enter a valid URL').max(1000).optional());
const boolish = z.preprocess((v) => (typeof v === 'string' ? v === 'true' : v), z.boolean());

// ---- Course content ----

export const courseModuleSchema = z.object({
  number: z.coerce.number().int().min(1).max(20),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  description: optionalText(2000),
  topics: z.array(z.string().trim().min(1).max(200)).max(40).default([]),
  hours: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(200).optional()),
});
export const updateCourseModuleSchema = courseModuleSchema.partial();

export const textbookSchema = z.object({
  title: z.string().trim().min(2).max(300),
  authors: z.string().trim().min(2).max(300),
  publisher: optionalText(200),
  edition: optionalText(50),
  year: z.preprocess(blankToUndefined, z.coerce.number().int().min(1900).max(2100).optional()),
  isbn: optionalText(20),
  kind: z.nativeEnum(TextbookKind).default(TextbookKind.TEXTBOOK),
  url: optionalUrl,
});
export const updateTextbookSchema = textbookSchema.partial();

export const studyMaterialSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  description: optionalText(2000),
  type: z.nativeEnum(MaterialType).default(MaterialType.NOTES),
  moduleId: optionalId,
  sectionId: optionalId,
  content: optionalText(200_000),
  externalUrl: optionalUrl,
  isPublished: boolish.default(true),
});
export const updateStudyMaterialSchema = studyMaterialSchema.partial();

// ---- Assignments ----

const assignmentFields = {
  moduleId: optionalId,
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().trim().min(10, 'Describe the assignment (at least 10 characters)').max(5000),
  instructions: optionalText(5000),
  maxMarks: z.coerce.number().int().min(1).max(1000),
  dueDate: z.coerce.date({ invalid_type_error: 'Enter a valid due date' }),
  allowLate: boolish.default(false),
};

export const assignmentSchema = z.object({
  sectionId: z.string().uuid('Select a section'),
  ...assignmentFields,
  status: z.enum([AssignmentStatus.DRAFT, AssignmentStatus.PUBLISHED]).default(AssignmentStatus.PUBLISHED),
});

export const updateAssignmentSchema = z
  .object({ ...assignmentFields, status: z.nativeEnum(AssignmentStatus) })
  .partial();

export const submitAssignmentSchema = z.object({
  content: optionalText(50_000),
});

export const reviewSubmissionSchema = z
  .object({
    status: z.enum([SubmissionStatus.APPROVED, SubmissionStatus.REJECTED, SubmissionStatus.RESUBMIT]),
    marksAwarded: z.preprocess(blankToUndefined, z.coerce.number().min(0).max(1000).optional()),
    feedback: optionalText(5000),
  })
  .refine((v) => v.status !== SubmissionStatus.APPROVED || v.marksAwarded !== undefined, {
    message: 'Marks are required to approve a submission',
    path: ['marksAwarded'],
  });

// ---- Study assistant ----

export const assistantChatSchema = z.object({
  courseId: z.string().uuid('Select a course'),
  moduleId: optionalId,
  threadId: optionalId,
  message: z.string().trim().min(2, 'Ask a question').max(2000),
});

export type CourseModuleInput = z.infer<typeof courseModuleSchema>;
export type TextbookInput = z.infer<typeof textbookSchema>;
export type StudyMaterialInput = z.infer<typeof studyMaterialSchema>;
export type AssignmentInput = z.infer<typeof assignmentSchema>;
export type UpdateAssignmentInput = z.infer<typeof updateAssignmentSchema>;
export type ReviewSubmissionInput = z.infer<typeof reviewSubmissionSchema>;
export type AssistantChatInput = z.infer<typeof assistantChatSchema>;
