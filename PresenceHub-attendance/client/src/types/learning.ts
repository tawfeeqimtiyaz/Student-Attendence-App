// ============================================
// Learning API shapes — courses, materials, assignments, study assistant
// Mirror the Prisma selects in server/src/modules/{courses,assignments,assistant}
// ============================================

import type { AssignmentStatus, IndexStatus, MaterialType, SubmissionStatus, TextbookKind } from '@college-erp/shared';
import type { PersonName } from './api';

type ISODate = string;

export interface FileMeta {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface CourseSectionRef {
  id: string;
  name: string;
  academicYear: string;
  semester: number;
  faculty: { user: PersonName };
}

export interface CourseSummary {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: number;
  description?: string | null;
  department: { name: string; code: string };
  sections: CourseSectionRef[];
  counts: { modules: number; textbooks: number; materials: number };
  teaching: boolean;
  canManage: boolean;
}

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  description?: string | null;
  topics: string[];
  hours?: number | null;
}

export interface Textbook {
  id: string;
  title: string;
  authors: string;
  publisher?: string | null;
  edition?: string | null;
  year?: number | null;
  isbn?: string | null;
  kind: TextbookKind;
  url?: string | null;
}

export interface StudyMaterial {
  id: string;
  title: string;
  description?: string | null;
  type: MaterialType;
  content?: string | null;
  externalUrl?: string | null;
  isPublished: boolean;
  indexStatus: IndexStatus;
  indexError?: string | null;
  chunkCount?: number | null;
  indexedAt?: ISODate | null;
  createdAt: ISODate;
  updatedAt: ISODate;
  moduleId?: string | null;
  sectionId?: string | null;
  module?: { id: string; number: number; title: string } | null;
  section?: { id: string; name: string; academicYear: string } | null;
  uploadedBy?: PersonName | null;
  file?: FileMeta | null;
}

export interface CourseDetail extends Omit<CourseSummary, 'counts' | 'teaching'> {
  modules: CourseModule[];
  textbooks: Textbook[];
  materials: StudyMaterial[];
  canManage: boolean;
  manageableSectionIds: string[];
}

export interface KnowledgeBaseStatus {
  service: {
    status: string;
    llmConfigured?: boolean;
    embeddingsConfigured?: boolean;
    chunks?: number | null;
    llmModel?: string;
    embeddingModel?: string;
    error?: string;
    /** Self-rebuild from the API (hosts without persistent storage). */
    sync?: { configured: boolean; state: 'idle' | 'running' | 'done' | 'failed'; processed: number; total?: number | null; failed: number; error?: string | null };
  };
  materials: Partial<Record<IndexStatus, number>>;
}

export interface ReindexResult {
  total: number;
  /** The RAG service is rebuilding by itself, in small batches (hosted deployments). */
  background?: boolean;
  started?: boolean;
  indexed?: number;
  failed?: number;
  not_indexed?: number;
}

// ---- Assignments ----

export interface RagSource {
  materialId: string;
  title: string;
  moduleTitle?: string | null;
  moduleNumber?: number | null;
  materialType?: string | null;
  snippet: string;
  score?: number | null;
}

export interface AiReview {
  suggestedMarks: number;
  maxMarks: number;
  verdict: 'APPROVE' | 'REVISE' | 'REJECT';
  summary: string;
  strengths: string[];
  improvements: string[];
  conceptCoverage: { concept: string; covered: boolean; note: string }[];
  integrityFlags: string[];
  sources: RagSource[];
  extractedChars: number;
  model: string;
}

export interface Submission {
  id: string;
  status: SubmissionStatus;
  attempt: number;
  isLate: boolean;
  submittedAt: ISODate;
  content?: string | null;
  marksAwarded?: number | null;
  feedback?: string | null;
  reviewedAt?: ISODate | null;
  aiReview?: AiReview | null;
  aiReviewedAt?: ISODate | null;
  file?: FileMeta | null;
}

export interface AssignmentBase {
  id: string;
  title: string;
  description: string;
  instructions?: string | null;
  maxMarks: number;
  dueDate: ISODate;
  allowLate: boolean;
  status: AssignmentStatus;
  createdAt: ISODate;
  section: {
    id: string;
    name: string;
    academicYear: string;
    course: { id: string; code: string; name: string };
    _count: { enrollments: number };
  };
  module?: { id: string; number: number; title: string } | null;
}

export interface FacultyAssignment extends AssignmentBase {
  stats: { enrolled: number; submitted: number } & Partial<Record<SubmissionStatus, number>>;
}

export interface StudentAssignment extends AssignmentBase {
  createdBy: PersonName;
  submission: Submission | null;
  canSubmit: boolean;
}

export interface RosterEntry {
  student: { id: string; rollNumber: string; user: PersonName & { email: string; avatarUrl?: string | null } };
  submission: Submission | null;
}

export interface AssignmentSubmissions {
  assignment: AssignmentBase;
  roster: RosterEntry[];
}

// ---- Study assistant ----

export interface ChatMessage {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  createdAt: ISODate;
  sources?: { items: RagSource[]; route: string; grounded: boolean } | null;
}

export interface ChatThreadSummary {
  id: string;
  title: string;
  createdAt: ISODate;
  updatedAt: ISODate;
  course: { id: string; code: string; name: string };
  module?: { id: string; number: number; title: string } | null;
  _count: { messages: number };
}

export interface ChatThread extends ChatThreadSummary {
  messages: ChatMessage[];
}

export interface ChatResponse {
  threadId: string;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export interface AssistantStatus {
  available: boolean;
  status: string;
  llmModel?: string;
  embeddingModel?: string;
  chunks?: number | null;
}
