// ============================================
// Manage Assignments — publish work to a section, review submissions
// manually or with an AI (RAG) review, and approve marks.
// Approved marks are written to the linked ASSIGNMENT exam, so they show up
// in Marks, Grades and Results like any other assessment.
// ============================================

import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  AlarmClock,
  Archive,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  TriangleAlert,
  Users,
  Wand2,
  XCircle,
} from 'lucide-react';
import { facultyApi } from '../../api/faculty.api';
import { coursesApi } from '../../api/courses.api';
import { assignmentsApi, type AssignmentPayload, type ReviewPayload } from '../../api/assignments.api';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ASSIGNMENT_STATUS_META, SUBMISSION_META, VERDICT_META } from '../../constants/learning';
import { getErrorMessage } from '../../utils/errors';
import { formatTimestamp } from '../../utils/format';
import { cn } from '../../utils/cn';
import { Page, PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button, IconButton } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { Dialog, ConfirmDialog } from '../../components/ui/Dialog';
import { FormField, Input, Select, Textarea } from '../../components/ui/Form';
import { Menu, MenuItem, MenuSeparator } from '../../components/ui/Menu';
import { PersonCell } from '../../components/ui/Avatar';
import { Meter } from '../../components/ui/Stats';
import { Alert, EmptyState, ErrorState, Skeleton, SkeletonRows } from '../../components/ui/States';
import { Markdown } from '../../components/learning/Markdown';
import { FileChip } from '../../components/learning/FileChip';
import type { AiReview, FacultyAssignment, RosterEntry, Submission } from '../../types/learning';

type Filter = 'all' | 'PUBLISHED' | 'DRAFT' | 'CLOSED';

/** `yyyy-MM-ddTHH:mm` in local time, for <input type="datetime-local">. */
function toLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const ManageAssignments: React.FC = () => {
  const assignments = useApiQuery(assignmentsApi.list, []);
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<FacultyAssignment | 'new' | null>(null);
  const [reviewing, setReviewing] = useState<FacultyAssignment | null>(null);
  const [deleting, setDeleting] = useState<FacultyAssignment | null>(null);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(() => {
    const c = { all: 0, PUBLISHED: 0, DRAFT: 0, CLOSED: 0 } as Record<Filter, number>;
    for (const a of assignments.data ?? []) {
      c.all++;
      c[a.status as Filter]++;
    }
    return c;
  }, [assignments.data]);

  const list = (assignments.data ?? []).filter((a) => filter === 'all' || a.status === filter);

  const setStatus = async (a: FacultyAssignment, status: 'PUBLISHED' | 'CLOSED') => {
    try {
      await assignmentsApi.update(a.id, { status });
      toast.success(status === 'PUBLISHED' ? 'Assignment published — students have been notified' : 'Assignment closed');
      assignments.reload();
    } catch (err) {
      toast.error(getErrorMessage(err, 'The assignment could not be updated.'));
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await assignmentsApi.remove(deleting.id);
      toast.success('Assignment deleted');
      setDeleting(null);
      assignments.reload();
    } catch (err) {
      toast.error(getErrorMessage(err, 'The assignment could not be deleted.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <PageHeader
        title="Assignments"
        description="Set assignments for your sections, review submissions (manually or with an AI review grounded in the course materials) and approve marks."
        actions={
          <Button leftIcon={<Plus />} onClick={() => setEditing('new')}>
            New assignment
          </Button>
        }
      />

      <Tabs
        label="Filter assignments"
        value={filter}
        onChange={setFilter}
        items={[
          { value: 'all', label: 'All', count: counts.all },
          { value: 'PUBLISHED', label: 'Open', count: counts.PUBLISHED },
          { value: 'DRAFT', label: 'Drafts', count: counts.DRAFT },
          { value: 'CLOSED', label: 'Closed', count: counts.CLOSED },
        ]}
      />

      <div className="space-y-3">
        {assignments.isLoading ? (
          <>
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </>
        ) : assignments.error ? (
          <Card>
            <ErrorState message={assignments.error} onRetry={assignments.reload} />
          </Card>
        ) : list.length === 0 ? (
          <Card>
            <EmptyState
              icon={ClipboardList}
              title={filter === 'all' ? 'No assignments yet' : 'Nothing here'}
              description={filter === 'all' ? 'Create an assignment for one of your sections. Students are notified when it is published.' : undefined}
              action={
                filter === 'all' ? (
                  <Button leftIcon={<Plus />} onClick={() => setEditing('new')}>
                    New assignment
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          list.map((a) => {
            const meta = ASSIGNMENT_STATUS_META[a.status];
            const pending = a.stats.SUBMITTED ?? 0;
            const overdue = new Date(a.dueDate).getTime() < Date.now();
            return (
              <Card key={a.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-fg-subtle">
                      {a.section.course.code} · Section {a.section.name} · {a.section.academicYear}
                      {a.module ? ` · Module ${a.module.number}` : ''}
                    </p>
                    <h2 className="mt-0.5 text-[15px] font-semibold text-fg">{a.title}</h2>
                    <p className="mt-1 line-clamp-2 text-[13px] text-fg-muted">{a.description}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={meta.tone} icon={meta.icon}>
                      {meta.label}
                    </Badge>
                    <Menu trigger={(p) => <IconButton {...p} label={`Actions for ${a.title}`} icon={<MoreHorizontal />} size="sm" />}>
                      <MenuItem icon={Pencil} onClick={() => setEditing(a)}>
                        Edit
                      </MenuItem>
                      {a.status !== 'PUBLISHED' && (
                        <MenuItem icon={Send} onClick={() => setStatus(a, 'PUBLISHED')}>
                          {a.status === 'CLOSED' ? 'Reopen' : 'Publish'}
                        </MenuItem>
                      )}
                      {a.status === 'PUBLISHED' && (
                        <MenuItem icon={Archive} onClick={() => setStatus(a, 'CLOSED')}>
                          Close submissions
                        </MenuItem>
                      )}
                      <MenuSeparator />
                      <MenuItem icon={Trash2} tone="danger" onClick={() => setDeleting(a)}>
                        Delete
                      </MenuItem>
                    </Menu>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-3 border-t border-line pt-3 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-subtle">
                    <span className={overdue && a.status === 'PUBLISHED' ? 'font-medium text-fg-muted' : undefined}>
                      <AlarmClock className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
                      {overdue ? 'Was due' : 'Due'} {formatTimestamp(a.dueDate, 'd MMM yyyy, HH:mm')}
                    </span>
                    <span>{a.maxMarks} marks</span>
                    {a.allowLate && <span>Late allowed</span>}
                  </div>
                  <div>
                    <p className="mb-1 text-xs tabular-nums text-fg-subtle">
                      {a.stats.submitted} of {a.stats.enrolled} submitted
                      {a.stats.APPROVED ? ` · ${a.stats.APPROVED} approved` : ''}
                    </p>
                    <Meter
                      value={a.stats.enrolled ? Math.round((a.stats.submitted / a.stats.enrolled) * 100) : 0}
                      label={`${a.stats.submitted} of ${a.stats.enrolled} submitted`}
                    />
                  </div>
                  <Button
                    size="sm"
                    variant={pending ? 'primary' : 'secondary'}
                    leftIcon={<Users />}
                    onClick={() => setReviewing(a)}
                  >
                    {pending ? `Review ${pending} pending` : 'Submissions'}
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {editing && (
        <AssignmentDialog
          assignment={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            assignments.reload();
          }}
        />
      )}

      {reviewing && (
        <SubmissionsSheet
          assignment={reviewing}
          onClose={() => {
            setReviewing(null);
            assignments.reload();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this assignment?"
        confirmLabel="Delete assignment"
        loading={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      >
        “{deleting?.title}” and all {deleting?.stats.submitted ?? 0} submission(s) will be removed, along with any marks already awarded for it.
      </ConfirmDialog>
    </Page>
  );
};

// ------------------------------------------------------------------
// Create / edit
// ------------------------------------------------------------------

interface AssignmentValues {
  sectionId: string;
  moduleId: string;
  title: string;
  description: string;
  instructions: string;
  maxMarks: string;
  dueDate: string;
  allowLate: boolean;
}

function AssignmentDialog({
  assignment,
  onClose,
  onSaved,
}: {
  assignment: FacultyAssignment | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isNew = !assignment;
  const sections = useApiQuery(isNew ? facultyApi.getSections : null, []);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState<false | 'DRAFT' | 'PUBLISHED' | 'SAVE'>(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AssignmentValues>({
    defaultValues: assignment
      ? {
          sectionId: assignment.section.id,
          moduleId: assignment.module?.id ?? '',
          title: assignment.title,
          description: assignment.description,
          instructions: assignment.instructions ?? '',
          maxMarks: String(assignment.maxMarks),
          dueDate: toLocalInput(new Date(assignment.dueDate)),
          allowLate: assignment.allowLate,
        }
      : {
          sectionId: '',
          moduleId: '',
          title: '',
          description: '',
          instructions: '',
          maxMarks: '20',
          dueDate: toLocalInput(new Date(Date.now() + 7 * 86_400_000)),
          allowLate: false,
        },
  });

  const sectionId = watch('sectionId');
  const courseId = assignment ? assignment.section.course.id : sections.data?.find((s) => s.id === sectionId)?.courseId;
  const course = useApiQuery(courseId ? () => coursesApi.get(courseId) : null, [courseId]);

  // Default to the first section once sections load.
  useEffect(() => {
    if (isNew && !sectionId && sections.data?.length) setValue('sectionId', sections.data[0].id);
  }, [isNew, sectionId, sections.data, setValue]);

  const save = (mode: 'DRAFT' | 'PUBLISHED' | 'SAVE') =>
    handleSubmit(async (v) => {
      setError('');
      const due = new Date(v.dueDate);
      if (Number.isNaN(due.getTime())) {
        setError('Enter a valid due date.');
        return;
      }
      const common = {
        moduleId: v.moduleId || null,
        title: v.title.trim(),
        description: v.description.trim(),
        instructions: v.instructions.trim(),
        maxMarks: Number(v.maxMarks),
        dueDate: due.toISOString(),
        allowLate: v.allowLate,
      };
      setSaving(mode);
      try {
        if (assignment) {
          await assignmentsApi.update(assignment.id, common);
          toast.success('Assignment updated');
        } else {
          const payload: AssignmentPayload = { ...common, sectionId: v.sectionId, status: mode === 'DRAFT' ? 'DRAFT' : 'PUBLISHED' };
          await assignmentsApi.create(payload);
          toast.success(mode === 'DRAFT' ? 'Draft saved' : 'Assignment published — students have been notified');
        }
        onSaved();
      } catch (err) {
        setError(getErrorMessage(err, 'The assignment could not be saved.'));
      } finally {
        setSaving(false);
      }
    })();

  return (
    <Dialog
      open
      onClose={onClose}
      variant="sheet"
      size="lg"
      dismissible={!saving}
      title={isNew ? 'New assignment' : 'Edit assignment'}
      description={
        isNew
          ? 'Students in the section are notified when it is published. Marks are recorded as an Assignment assessment.'
          : `${assignment.section.course.code} · Section ${assignment.section.name}`
      }
      footer={
        isNew ? (
          <>
            <Button variant="secondary" onClick={() => save('DRAFT')} loading={saving === 'DRAFT'} disabled={Boolean(saving)}>
              Save as draft
            </Button>
            <Button leftIcon={<Send />} onClick={() => save('PUBLISHED')} loading={saving === 'PUBLISHED'} disabled={Boolean(saving)}>
              Publish
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose} disabled={Boolean(saving)}>
              Cancel
            </Button>
            <Button onClick={() => save('SAVE')} loading={saving === 'SAVE'}>
              Save changes
            </Button>
          </>
        )
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save(isNew ? 'PUBLISHED' : 'SAVE');
        }}
      >
        {error && <Alert tone="danger">{error}</Alert>}

        {isNew && (
          <FormField label="Section" required error={errors.sectionId?.message}>
            {sections.isLoading ? (
              <Skeleton className="h-9" />
            ) : sections.error ? (
              <Alert tone="danger">{sections.error}</Alert>
            ) : !sections.data?.length ? (
              <Alert tone="warning">You are not assigned to any sections yet.</Alert>
            ) : (
              <Select {...register('sectionId', { required: 'Select a section' })} onChange={(e) => { setValue('sectionId', e.target.value); setValue('moduleId', ''); }}>
                {sections.data.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.course.code} — {s.course.name} · Section {s.name} ({s.academicYear}) · {s._count.enrollments} students
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        )}

        <FormField label="Module" hint="Linking a module focuses the AI review on that module's materials.">
          <Select {...register('moduleId')} disabled={!course.data}>
            <option value="">Whole course</option>
            {course.data?.modules.map((m) => (
              <option key={m.id} value={m.id}>
                Module {m.number} — {m.title}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Title" required error={errors.title?.message}>
          <Input
            {...register('title', { required: 'Enter a title', minLength: { value: 3, message: 'At least 3 characters' }, maxLength: 200 })}
            placeholder="e.g. Sorting algorithms — analysis and implementation"
          />
        </FormField>

        <FormField label="Task" required hint="What students must do. Markdown is supported." error={errors.description?.message}>
          <Textarea
            rows={6}
            {...register('description', {
              required: 'Describe the assignment',
              minLength: { value: 10, message: 'At least 10 characters' },
              maxLength: { value: 5000, message: 'At most 5000 characters' },
            })}
          />
        </FormField>

        <FormField label="Instructions and rubric" hint="Optional: format, marking scheme, what a strong answer covers. The AI review uses this too.">
          <Textarea rows={4} {...register('instructions', { maxLength: { value: 5000, message: 'At most 5000 characters' } })} />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Maximum marks" required error={errors.maxMarks?.message}>
            <Input
              type="number"
              min={1}
              max={1000}
              inputMode="numeric"
              {...register('maxMarks', {
                required: 'Enter the maximum marks',
                validate: (v) => (Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 1000) || 'A whole number from 1 to 1000',
              })}
            />
          </FormField>
          <FormField label="Due" required error={errors.dueDate?.message}>
            <Input type="datetime-local" {...register('dueDate', { required: 'Choose a due date' })} />
          </FormField>
        </div>

        <label className="flex items-start gap-2.5 text-[13px] text-fg">
          <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-brand)]" {...register('allowLate')} />
          <span>
            Accept late submissions
            <span className="block text-xs text-fg-subtle">Late work is accepted after the due date and marked as late.</span>
          </span>
        </label>

        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

// ------------------------------------------------------------------
// Submissions and review
// ------------------------------------------------------------------

function SubmissionsSheet({ assignment, onClose }: { assignment: FacultyAssignment; onClose: () => void }) {
  const roster = useApiQuery(() => assignmentsApi.submissions(assignment.id), [assignment.id]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'SUBMITTED' | 'graded' | 'MISSING'>('all');

  const entries = roster.data?.roster ?? [];
  const selected = entries.find((e) => e.submission?.id === selectedId) ?? null;
  const shown = entries.filter((e) => {
    const s = e.submission?.status;
    if (filter === 'all') return true;
    if (filter === 'MISSING') return !s;
    if (filter === 'SUBMITTED') return s === 'SUBMITTED';
    return s === 'APPROVED' || s === 'REJECTED' || s === 'RESUBMIT';
  });
  const count = (f: typeof filter) =>
    entries.filter((e) => {
      const s = e.submission?.status;
      return f === 'MISSING' ? !s : f === 'SUBMITTED' ? s === 'SUBMITTED' : s && s !== 'SUBMITTED';
    }).length;

  /** After a review, refresh and move to the next submission awaiting review. */
  const onReviewed = async (current: string) => {
    const data = await roster.reload();
    const next = data?.roster.find((e) => e.submission?.status === 'SUBMITTED' && e.submission.id !== current);
    setSelectedId(next?.submission?.id ?? null);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      variant="sheet"
      size="lg"
      className="sm:max-w-3xl"
      title={selected ? (
        <span className="flex items-center gap-2">
          <IconButton label="Back to all submissions" icon={<ArrowLeft />} size="sm" onClick={() => setSelectedId(null)} />
          Review submission
        </span>
      ) : (
        'Submissions'
      )}
      description={`${assignment.title} · ${assignment.section.course.code} · Section ${assignment.section.name} · ${assignment.maxMarks} marks`}
    >
      {roster.isLoading ? (
        <SkeletonRows rows={6} />
      ) : roster.error ? (
        <ErrorState message={roster.error} onRetry={roster.reload} />
      ) : selected?.submission ? (
        <ReviewPanel
          key={selected.submission.id}
          entry={selected as RosterEntry & { submission: Submission }}
          maxMarks={assignment.maxMarks}
          dueDate={assignment.dueDate}
          onReviewed={onReviewed}
          onAiReviewed={() => roster.reload()}
        />
      ) : (
        <div className="space-y-4">
          <Tabs
            label="Filter submissions"
            value={filter}
            onChange={setFilter}
            items={[
              { value: 'all', label: 'All', count: entries.length },
              { value: 'SUBMITTED', label: 'To review', count: count('SUBMITTED') },
              { value: 'graded', label: 'Reviewed', count: count('graded') },
              { value: 'MISSING', label: 'Not submitted', count: count('MISSING') },
            ]}
          />
          {shown.length === 0 ? (
            <EmptyState compact icon={Users} title="No students in this view" />
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line">
              {shown.map((e) => {
                const sub = e.submission;
                const meta = SUBMISSION_META[sub?.status ?? 'MISSING'];
                return (
                  <li key={e.student.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
                    <PersonCell
                      person={e.student.user}
                      secondary={
                        <>
                          {e.student.rollNumber}
                          {sub && ` · ${formatTimestamp(sub.submittedAt, 'd MMM, HH:mm')}`}
                          {sub?.isLate && ' · late'}
                          {sub && sub.attempt > 1 && ` · attempt ${sub.attempt}`}
                        </>
                      }
                    />
                    <div className="flex items-center gap-2">
                      {sub?.aiReview && sub.status === 'SUBMITTED' && (
                        <Badge tone="brand" icon={Sparkles}>
                          AI {sub.aiReview.suggestedMarks}/{sub.aiReview.maxMarks}
                        </Badge>
                      )}
                      {sub?.marksAwarded != null && sub.status !== 'SUBMITTED' && (
                        <span className="text-[13px] font-semibold tabular-nums text-fg">
                          {sub.marksAwarded}/{assignment.maxMarks}
                        </span>
                      )}
                      <Badge tone={meta.tone} icon={meta.icon}>
                        {meta.label}
                      </Badge>
                      {sub && (
                        <Button size="sm" variant={sub.status === 'SUBMITTED' ? 'primary' : 'secondary'} leftIcon={<Eye />} onClick={() => setSelectedId(sub.id)}>
                          {sub.status === 'SUBMITTED' ? 'Review' : 'Open'}
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Dialog>
  );
}

type Decision = ReviewPayload['status'];

const DECISIONS: { value: Decision; label: string; hint: string; icon: React.ComponentType<{ className?: string }>; cls: string }[] = [
  { value: 'APPROVED', label: 'Approve', hint: 'Award marks', icon: CheckCircle2, cls: 'peer-checked:border-success peer-checked:bg-success-soft peer-checked:text-success-text' },
  { value: 'RESUBMIT', label: 'Ask to resubmit', hint: 'Student revises it', icon: RotateCcw, cls: 'peer-checked:border-warning peer-checked:bg-warning-soft peer-checked:text-warning-text' },
  { value: 'REJECTED', label: 'Reject', hint: 'Not accepted', icon: XCircle, cls: 'peer-checked:border-danger peer-checked:bg-danger-soft peer-checked:text-danger-text' },
];

function ReviewPanel({
  entry,
  maxMarks,
  dueDate,
  onReviewed,
  onAiReviewed,
}: {
  entry: RosterEntry & { submission: Submission };
  maxMarks: number;
  dueDate: string;
  onReviewed: (submissionId: string) => void;
  onAiReviewed: () => void;
}) {
  const sub = entry.submission;
  const [ai, setAi] = useState<AiReview | null>(sub.aiReview ?? null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [decision, setDecision] = useState<Decision>(sub.status === 'SUBMITTED' ? 'APPROVED' : (sub.status as Decision));
  const [marks, setMarks] = useState(sub.marksAwarded != null ? String(sub.marksAwarded) : '');
  const [feedback, setFeedback] = useState(sub.feedback ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const runAi = async () => {
    setAiBusy(true);
    setAiError('');
    try {
      const updated = await assignmentsApi.aiReview(sub.id);
      setAi(updated.aiReview ?? null);
      onAiReviewed();
      toast.success('AI review ready');
    } catch (err) {
      setAiError(getErrorMessage(err, 'The AI review could not be completed.'));
    } finally {
      setAiBusy(false);
    }
  };

  const useSuggestion = () => {
    if (!ai) return;
    setDecision(ai.verdict === 'APPROVE' ? 'APPROVED' : ai.verdict === 'REVISE' ? 'RESUBMIT' : 'REJECTED');
    setMarks(String(Math.min(ai.suggestedMarks, maxMarks)));
    const lines = [ai.summary];
    if (ai.strengths.length) lines.push('', 'Strengths:', ...ai.strengths.map((s) => `- ${s}`));
    if (ai.improvements.length) lines.push('', 'To improve:', ...ai.improvements.map((s) => `- ${s}`));
    setFeedback(lines.join('\n').slice(0, 5000));
  };

  const save = async () => {
    setError('');
    const n = marks.trim() === '' ? undefined : Number(marks);
    if (decision === 'APPROVED' && n === undefined) {
      setError('Enter the marks to approve this submission.');
      return;
    }
    if (n !== undefined && (Number.isNaN(n) || n < 0 || n > maxMarks)) {
      setError(`Marks must be between 0 and ${maxMarks}.`);
      return;
    }
    setSaving(true);
    try {
      await assignmentsApi.review(sub.id, {
        status: decision,
        marksAwarded: decision === 'RESUBMIT' ? undefined : n,
        feedback: feedback.trim() || undefined,
      });
      toast.success(decision === 'APPROVED' ? 'Approved — marks recorded' : decision === 'RESUBMIT' ? 'Sent back for resubmission' : 'Submission rejected');
      onReviewed(sub.id);
    } catch (err) {
      setError(getErrorMessage(err, 'The review could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  const meta = SUBMISSION_META[sub.status];

  return (
    <div className="space-y-5">
      {/* Student and submission */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PersonCell person={entry.student.user} secondary={`${entry.student.rollNumber} · ${entry.student.user.email}`} />
        <div className="flex flex-wrap items-center gap-2">
          {sub.isLate && <Badge tone="warning">Late</Badge>}
          {sub.attempt > 1 && <Badge>Attempt {sub.attempt}</Badge>}
          <Badge tone={meta.tone} icon={meta.icon}>
            {meta.label}
          </Badge>
        </div>
      </div>
      <p className="text-xs text-fg-subtle">
        Submitted {formatTimestamp(sub.submittedAt, 'd MMM yyyy, HH:mm')} · due {formatTimestamp(dueDate, 'd MMM yyyy, HH:mm')}
      </p>

      <section className="space-y-2 rounded-lg border border-line p-4">
        <h3 className="text-[13px] font-semibold text-fg">Submission</h3>
        {sub.content ? (
          <div className="max-h-96 overflow-y-auto">
            <Markdown>{sub.content}</Markdown>
          </div>
        ) : (
          <p className="text-[13px] text-fg-subtle">No written answer{sub.file ? ' — see the attached file.' : '.'}</p>
        )}
        {sub.file && <FileChip file={sub.file} path={assignmentsApi.submissionFileUrl(sub.id)} />}
      </section>

      {/* AI review */}
      <section className="space-y-3 rounded-lg border border-brand/25 bg-brand-soft/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-fg">
            <Sparkles className="size-4 text-brand-text" aria-hidden /> AI review
            <span className="font-normal text-fg-subtle">— grounded in this course's materials</span>
          </h3>
          <Button size="sm" variant="secondary" leftIcon={<Wand2 />} loading={aiBusy} onClick={runAi}>
            {ai ? 'Run again' : 'Run AI review'}
          </Button>
        </div>
        {aiError && <Alert tone="danger">{aiError}</Alert>}
        {aiBusy && !ai && <p className="text-[13px] text-fg-subtle">Reading the submission and checking it against the course materials… this can take up to a minute.</p>}
        {!ai && !aiBusy && !aiError && (
          <p className="text-[13px] text-fg-subtle">
            Optional. The assistant suggests marks and feedback using the assignment, its rubric and the course materials. You make the final decision.
          </p>
        )}
        {ai && <AiReviewView review={ai} onUse={useSuggestion} reviewedAt={sub.aiReviewedAt} />}
      </section>

      {/* Decision */}
      <section className="space-y-4 border-t border-line pt-4">
        <h3 className="text-[13px] font-semibold text-fg">Your decision</h3>
        {error && <Alert tone="danger">{error}</Alert>}
        <fieldset className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <legend className="sr-only">Decision</legend>
          {DECISIONS.map((d) => (
            <label key={d.value} className="relative cursor-pointer">
              <input
                type="radio"
                name="decision"
                value={d.value}
                checked={decision === d.value}
                onChange={() => setDecision(d.value)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex items-center gap-2 rounded-lg border border-line px-3 py-2.5 text-[13px] text-fg-muted transition-colors hover:border-line-strong peer-focus-visible:ring-2 peer-focus-visible:ring-brand',
                  d.cls
                )}
              >
                <d.icon className="size-4 shrink-0" />
                <span>
                  <span className="block font-medium">{d.label}</span>
                  <span className="block text-xs opacity-80">{d.hint}</span>
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        {decision !== 'RESUBMIT' && (
          <FormField label={`Marks (out of ${maxMarks})`} required={decision === 'APPROVED'} hint={decision === 'REJECTED' ? 'Leave blank to record 0.' : undefined}>
            <Input type="number" min={0} max={maxMarks} step={0.5} inputMode="decimal" value={marks} onChange={(e) => setMarks(e.target.value)} className="max-w-40" />
          </FormField>
        )}
        <FormField label="Feedback to the student" hint="The student sees this with their result.">
          <Textarea rows={6} maxLength={5000} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
        </FormField>
        <div className="flex justify-end">
          <Button onClick={save} loading={saving} leftIcon={<CheckCircle2 />}>
            Save review
          </Button>
        </div>
      </section>
    </div>
  );
}

function AiReviewView({ review, onUse, reviewedAt }: { review: AiReview; onUse: () => void; reviewedAt?: string | null }) {
  const verdict = VERDICT_META[review.verdict] ?? { label: review.verdict, tone: 'neutral' as const };
  return (
    <div className="space-y-3 text-[13px]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-lg font-semibold tabular-nums text-fg">
          {review.suggestedMarks}
          <span className="text-sm font-normal text-fg-subtle"> / {review.maxMarks}</span>
        </span>
        <Badge tone={verdict.tone}>{verdict.label}</Badge>
        <Button size="sm" variant="ghost" onClick={onUse} className="ml-auto">
          Use suggestion
        </Button>
      </div>
      <p className="text-fg">{review.summary}</p>

      {review.integrityFlags.length > 0 && (
        <Alert tone="warning" title="Check before grading">
          <ul className="list-disc pl-4">
            {review.integrityFlags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {review.strengths.length > 0 && (
          <div>
            <p className="mb-1 font-medium text-success-text">Strengths</p>
            <ul className="list-disc space-y-0.5 pl-4 text-fg-muted">
              {review.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
        {review.improvements.length > 0 && (
          <div>
            <p className="mb-1 font-medium text-warning-text">To improve</p>
            <ul className="list-disc space-y-0.5 pl-4 text-fg-muted">
              {review.improvements.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {review.conceptCoverage.length > 0 && (
        <div>
          <p className="mb-1 font-medium text-fg">Concept coverage</p>
          <ul className="space-y-1">
            {review.conceptCoverage.map((c) => (
              <li key={c.concept} className="flex items-start gap-2">
                {c.covered ? (
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success-text" aria-label="Covered" />
                ) : (
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning-text" aria-label="Missing" />
                )}
                <span>
                  <span className="font-medium text-fg">{c.concept}</span>
                  {c.note && <span className="text-fg-muted"> — {c.note}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {review.sources.length > 0 && (
        <details className="rounded-md bg-card/70 px-3 py-2">
          <summary className="cursor-pointer text-xs font-medium text-fg-muted">
            {review.sources.length} course source{review.sources.length === 1 ? '' : 's'} used
          </summary>
          <ol className="mt-2 space-y-1.5">
            {review.sources.map((s, i) => (
              <li key={`${s.materialId}-${i}`} className="text-xs">
                <span className="font-medium text-fg">
                  [{i + 1}] {s.title}
                </span>
                {s.moduleNumber ? <span className="text-fg-subtle"> · Module {s.moduleNumber}</span> : null}
                <p className="line-clamp-2 text-fg-subtle">{s.snippet}</p>
              </li>
            ))}
          </ol>
        </details>
      )}

      <p className="text-[11px] text-fg-subtle">
        {review.model}
        {reviewedAt ? ` · ${formatTimestamp(reviewedAt, 'd MMM, HH:mm')}` : ''} · AI suggestions can be wrong; the decision is yours.
      </p>
    </div>
  );
}
