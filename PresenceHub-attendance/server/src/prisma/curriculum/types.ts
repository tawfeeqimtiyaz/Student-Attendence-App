// ============================================
// Curriculum seed types
// Syllabi follow the unit structure common to Indian B.Tech programmes
// (AICTE model curriculum / AKTU / VTU / Anna University) and the matching
// NPTEL courses; textbooks are the standard prescribed texts.
// ============================================

export interface CurriculumModule {
  number: number;
  title: string;
  hours: number;
  description: string;
  topics: string[];
  /** Study notes (markdown) — seeded as a NOTES material and indexed for RAG. */
  notes: string;
}

export interface CurriculumBook {
  title: string;
  authors: string;
  publisher: string;
  edition?: string;
  year?: number;
  kind: 'TEXTBOOK' | 'REFERENCE';
}

export interface CurriculumLink {
  title: string;
  url: string;
  description: string;
}

export interface CurriculumAssignment {
  title: string;
  moduleNumber: number;
  maxMarks: number;
  description: string;
  instructions: string;
  /** Sample submissions (a strong one and a weak one) for the review demo. */
  sampleAnswers: [string, string];
}

export interface CourseCurriculum {
  code: string;
  description: string;
  modules: CurriculumModule[];
  textbooks: CurriculumBook[];
  links: CurriculumLink[];
  questionBank: string;
  assignment: CurriculumAssignment;
}
