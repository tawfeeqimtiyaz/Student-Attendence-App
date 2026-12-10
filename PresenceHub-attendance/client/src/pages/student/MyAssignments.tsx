// ============================================
// My Assignments — submit work, track review status, read feedback
// ============================================

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlarmClock, ClipboardList, FileText, Send, Sparkles } from 'lucide-react';
import { assignmentsApi } from '../../api/assignments.api';
import { useApiQuery } from '../../hooks/useApiQuery';
import { SUBMISSION_META } from '../../constants/learning';
import { getErrorMessage } from '../../utils/errors';
import { formatTimestamp } from '../../utils/format';
import { Page, PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { Dialog } from '../../components/ui/Dialog';
import { FormField, Textarea } from '../../components/ui/Form';
import { Alert, EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { Markdown } from '../../components/learning/Markdown';
import { FileChip } from '../../components/learning/FileChip';
import { FileInput } from '../../components/learning/FileInput';
import type { StudentAssignment } from '../../types/learning';

type Tab = 'todo' | 'submitted' | 'graded';

function bucket(a: StudentAssignment): Tab {
  const s = a.submission?.status;
  if (s === 'APPROVED' || s === 'REJECTED') return 'graded';
  if (s === 'SUBMITTED') return 'submitted';
  return 'todo'; // not submitted yet, or sent back for resubmission
}

function dueLabel(due: string): { text: string; overdue: boolean } {
  const ms = new Date(due).getTime() - Date.now();
  if (ms < 0) return { text: `Was due ${formatTimestamp(due, 'd MMM, HH:mm')}`, overdue: true };
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 24) return { text: `Due in ${Math.max(1, hours)} h`, overdue: false };
  const days = Math.round(hours / 24);
  return { text: `Due in ${days} day${days === 1 ? '' : 's'} · ${formatTimestamp(due, 'd MMM, HH:mm')}`, overdue: false };
}

export const MyAssignments: React.FC = () => {
  const { data, error, isLoading, reload } = useApiQuery(assignmentsApi.mine, []);
  const [tab, setTab] = useState<Tab>('todo');
  const [active, setActive] = useState<StudentAssignment | null>(null);

  const grouped = useMemo(() => {
    const out: Record<Tab, StudentAssignment[]> = { todo: [], submitted: [], graded: [] };
    for (const a of data ?? []) out[bucket(a)].push(a);
    out.todo.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return out;
  }, [data]);

  const list = grouped[tab];

  return (
    <Page>
      <PageHeader
        title="Assignments"
        description="Submit your work before the due date. Your faculty reviews each submission and approved marks appear under Marks."
      />

      <Tabs
        label="Assignment status"
        value={tab}
        onChange={setTab}
        idPrefix="assignments"
        items={[
          { value: 'todo', label: 'To do', count: grouped.todo.length },
          { value: 'submitted', label: 'Awaiting review', count: grouped.submitted.length },
          { value: 'graded', label: 'Graded', count: grouped.graded.length },
        ]}
      />

      <div id="assignments-panel" role="tabpanel" className="space-y-3">
        {isLoading ? (
          <>
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </>
        ) : error ? (
          <Card>
            <ErrorState message={error} onRetry={reload} />
          </Card>
        ) : list.length === 0 ? (
          <Card>
            <EmptyState
              icon={ClipboardList}
              title={tab === 'todo' ? 'Nothing to do right now' : tab === 'submitted' ? 'Nothing awaiting review' : 'No graded work yet'}
              description={tab === 'todo' ? 'New assignments from your faculty will appear here.' : undefined}
            />
          </Card>
        ) : (
          list.map((a) => <AssignmentCard key={a.id} assignment={a} onOpen={() => setActive(a)} />)
        )}
      </div>

      <SubmitDialog
        assignment={active}
        onClose={() => setActive(null)}
        onSubmitted={() => {
          setActive(null);
          reload();
        }}
      />
    </Page>
  );
};

function AssignmentCard({ assignment: a, onOpen }: { assignment: StudentAssignment; onOpen: () => void }) {
  const sub = a.submission;
  const meta = SUBMISSION_META[sub?.status ?? 'MISSING'];
  const due = dueLabel(a.dueDate);
  const graded = sub?.status === 'APPROVED' || sub?.status === 'REJECTED';

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-fg-subtle">
            {a.section.course.code} · {a.section.course.name}
            {a.module ? ` · Module ${a.module.number}` : ''}
          </p>
          <h2 className="mt-0.5 text-[15px] font-semibold text-fg">{a.title}</h2>
          <p className="mt-1 line-clamp-2 text-[13px] text-fg-muted">{a.description}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Badge tone={meta.tone} icon={meta.icon}>
            {meta.label}
          </Badge>
          {graded && sub?.marksAwarded != null && (
            <span className="text-sm font-semibold tabular-nums text-fg">
              {sub.marksAwarded} / {a.maxMarks}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-subtle">
          <span className={due.overdue && !sub ? 'font-medium text-danger-text' : undefined}>
            <AlarmClock className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
            {due.text}
          </span>
          <span>{a.maxMarks} marks</span>
          {a.allowLate && <span>Late submissions accepted</span>}
          {sub && (
            <span>
              Submitted {formatTimestamp(sub.submittedAt, 'd MMM, HH:mm')}
              {sub.attempt > 1 ? ` · attempt ${sub.attempt}` : ''}
              {sub.isLate ? ' · late' : ''}
            </span>
          )}
        </div>
        <Button size="sm" variant={a.canSubmit && sub?.status !== 'SUBMITTED' ? 'primary' : 'secondary'} onClick={onOpen}>
          {!a.canSubmit ? 'View' : !sub ? 'Submit' : sub.status === 'RESUBMIT' ? 'Resubmit' : 'View or edit'}
        </Button>
      </div>

      {sub?.feedback && (sub.status !== 'SUBMITTED') && (
        <Alert tone={sub.status === 'APPROVED' ? 'success' : sub.status === 'RESUBMIT' ? 'warning' : 'danger'} title="Faculty feedback">
          <p className="whitespace-pre-wrap">{sub.feedback}</p>
        </Alert>
      )}
    </Card>
  );
}

function SubmitDialog({
  assignment: a,
  onClose,
  onSubmitted,
}: {
  assignment: StudentAssignment | null;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastId, setLastId] = useState<string | null>(null);

  // Reset the form whenever a different assignment opens.
  if (a && a.id !== lastId) {
    setLastId(a.id);
    setContent(a.submission?.content ?? '');
    setFile(null);
    setError('');
  }

  if (!a) return null;

  const sub = a.submission;
  const editable = a.canSubmit;

  const submit = async () => {
    setError('');
    if (!content.trim() && !file && !sub?.file) {
      setError('Write your answer or attach a file.');
      return;
    }
    const form = new FormData();
    form.append('content', content);
    if (file) form.append('file', file);
    setSaving(true);
    try {
      await assignmentsApi.submit(a.id, form);
      toast.success(sub ? 'Submission updated' : 'Assignment submitted');
      onSubmitted();
    } catch (err) {
      setError(getErrorMessage(err, 'The assignment could not be submitted.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      variant="sheet"
      size="lg"
      dismissible={!saving}
      title={a.title}
      description={`${a.section.course.code} · ${a.maxMarks} marks · due ${formatTimestamp(a.dueDate, 'd MMM yyyy, HH:mm')}`}
      footer={
        editable ? (
          <>
            <Button variant="secondary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={submit} loading={saving} leftIcon={<Send />}>
              {sub ? 'Update submission' : 'Submit'}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        )
      }
    >
      <div className="space-y-5">
        <section className="space-y-2">
          <h3 className="text-[13px] font-semibold text-fg">Task</h3>
          <Markdown>{a.description}</Markdown>
          {a.instructions && (
            <>
              <h3 className="pt-2 text-[13px] font-semibold text-fg">Instructions</h3>
              <Markdown>{a.instructions}</Markdown>
            </>
          )}
          <p className="flex items-center gap-1.5 pt-1 text-xs text-fg-subtle">
            <Sparkles className="size-3.5" aria-hidden />
            Stuck on a concept?{' '}
            <Link to={`/student/assistant?course=${a.section.course.id}`} className="font-medium text-brand-text hover:underline">
              Ask the study assistant
            </Link>
          </p>
        </section>

        {sub?.status === 'RESUBMIT' && (
          <Alert tone="warning" title="Your faculty asked you to resubmit">
            {sub.feedback ? <p className="whitespace-pre-wrap">{sub.feedback}</p> : 'Revise your work and submit it again.'}
          </Alert>
        )}
        {!editable && !sub && (
          <Alert tone="danger" title="Submissions are closed">
            The due date has passed or the assignment was closed.
          </Alert>
        )}

        {editable ? (
          <section className="space-y-4 border-t border-line pt-4">
            {error && <Alert tone="danger">{error}</Alert>}
            <FormField label="Your answer" hint="Markdown is supported. You can also attach a file below.">
              <Textarea rows={12} maxLength={50_000} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your answer here…" />
            </FormField>
            <FormField label="Attachment" hint="PDF, Word, PowerPoint, text or source code. Max 10 MB.">
              <FileInput file={file} onChange={setFile} onError={setError} existingName={sub?.file?.fileName} />
            </FormField>
            {sub?.file && !file && (
              <p className="text-xs text-fg-subtle">Your previously attached file is kept unless you choose a new one.</p>
            )}
          </section>
        ) : sub ? (
          <section className="space-y-3 border-t border-line pt-4">
            <h3 className="text-[13px] font-semibold text-fg">Your submission</h3>
            {sub.content ? <Markdown>{sub.content}</Markdown> : <p className="text-[13px] text-fg-subtle">No written answer.</p>}
            {sub.file && <FileChip file={sub.file} path={assignmentsApi.submissionFileUrl(sub.id)} />}
            {sub.marksAwarded != null && (
              <p className="flex items-center gap-2 text-sm">
                <FileText className="size-4 text-fg-subtle" aria-hidden />
                Marks: <strong className="tabular-nums">{sub.marksAwarded} / {a.maxMarks}</strong>
              </p>
            )}
            {sub.feedback && (
              <Alert tone={sub.status === 'APPROVED' ? 'success' : 'danger'} title="Faculty feedback">
                <p className="whitespace-pre-wrap">{sub.feedback}</p>
              </Alert>
            )}
          </section>
        ) : null}
      </div>
    </Dialog>
  );
}
