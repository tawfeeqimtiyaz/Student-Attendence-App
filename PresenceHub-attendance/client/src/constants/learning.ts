// ============================================
// Learning vocabularies — material types, assignment & submission statuses
// ============================================

import type { ComponentType } from 'react';
import {
  BookMarked,
  CheckCircle2,
  CircleHelp,
  Clock,
  FileQuestion,
  FileText,
  FlaskConical,
  Link2,
  MonitorPlay,
  NotebookPen,
  Presentation,
  RotateCcw,
  Send,
  XCircle,
  Archive,
  PencilLine,
} from 'lucide-react';
import { MaterialType } from '@college-erp/shared';
import type { Tone } from '../components/ui/Badge';

type Icon = ComponentType<{ className?: string }>;

export const MATERIAL_TYPES: { value: MaterialType; label: string; icon: Icon }[] = [
  { value: MaterialType.NOTES, label: 'Notes', icon: NotebookPen },
  { value: MaterialType.SLIDES, label: 'Slides', icon: Presentation },
  { value: MaterialType.LAB_MANUAL, label: 'Lab manual', icon: FlaskConical },
  { value: MaterialType.QUESTION_BANK, label: 'Question bank', icon: FileQuestion },
  { value: MaterialType.TEXTBOOK_CHAPTER, label: 'Textbook chapter', icon: BookMarked },
  { value: MaterialType.VIDEO, label: 'Video', icon: MonitorPlay },
  { value: MaterialType.REFERENCE_LINK, label: 'Reference link', icon: Link2 },
  { value: MaterialType.OTHER, label: 'Other', icon: FileText },
];

export function materialMeta(type: string) {
  return MATERIAL_TYPES.find((m) => m.value === type) ?? { value: type, label: type, icon: FileText };
}

export const SUBMISSION_META: Record<string, { label: string; tone: Tone; icon: Icon }> = {
  SUBMITTED: { label: 'Awaiting review', tone: 'info', icon: Send },
  APPROVED: { label: 'Approved', tone: 'success', icon: CheckCircle2 },
  REJECTED: { label: 'Not accepted', tone: 'danger', icon: XCircle },
  RESUBMIT: { label: 'Resubmit', tone: 'warning', icon: RotateCcw },
  MISSING: { label: 'Not submitted', tone: 'neutral', icon: CircleHelp },
};

export const ASSIGNMENT_STATUS_META: Record<string, { label: string; tone: Tone; icon: Icon }> = {
  DRAFT: { label: 'Draft', tone: 'neutral', icon: PencilLine },
  PUBLISHED: { label: 'Open', tone: 'success', icon: Clock },
  CLOSED: { label: 'Closed', tone: 'neutral', icon: Archive },
};

export const VERDICT_META: Record<string, { label: string; tone: Tone }> = {
  APPROVE: { label: 'Suggests approve', tone: 'success' },
  REVISE: { label: 'Suggests revision', tone: 'warning' },
  REJECT: { label: 'Suggests reject', tone: 'danger' },
};

export const UPLOAD_ACCEPT = '.pdf,.docx,.pptx,.txt,.md,.py,.c,.cpp,.java,.js,.ts,.html,.css,.sql';
