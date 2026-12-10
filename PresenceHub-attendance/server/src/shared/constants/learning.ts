// ============================================
// Learning — course content, assignments & study assistant enums
// ============================================

export enum MaterialType {
  NOTES = 'NOTES',
  SLIDES = 'SLIDES',
  LAB_MANUAL = 'LAB_MANUAL',
  QUESTION_BANK = 'QUESTION_BANK',
  TEXTBOOK_CHAPTER = 'TEXTBOOK_CHAPTER',
  VIDEO = 'VIDEO',
  REFERENCE_LINK = 'REFERENCE_LINK',
  OTHER = 'OTHER',
}

export enum TextbookKind {
  TEXTBOOK = 'TEXTBOOK',
  REFERENCE = 'REFERENCE',
}

export enum IndexStatus {
  NOT_INDEXED = 'NOT_INDEXED',
  INDEXED = 'INDEXED',
  FAILED = 'FAILED',
}

export enum AssignmentStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CLOSED = 'CLOSED',
}

export enum SubmissionStatus {
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  RESUBMIT = 'RESUBMIT',
}

/** File types accepted for study materials and assignment submissions. */
export const UPLOAD_EXTENSIONS = ['.pdf', '.docx', '.pptx', '.txt', '.md', '.py', '.c', '.cpp', '.java', '.js', '.ts', '.html', '.css', '.sql'] as const;
export const MAX_UPLOAD_MB = 10;
