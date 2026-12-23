// ============================================
// Study Assistant — course-scoped RAG chat (LangGraph service).
// Answers are grounded in the course's published study materials and cite
// their sources; conversations are saved per course.
// ============================================

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen, Bot, ChevronDown, Loader2, MessageSquarePlus, SendHorizonal, Sparkles, Trash2, User } from 'lucide-react';
import { coursesApi } from '../../api/courses.api';
import { assistantApi } from '../../api/assistant.api';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useAuthStore } from '../../stores/auth.store';
import { getErrorMessage } from '../../utils/errors';
import { formatTimestamp } from '../../utils/format';
import { cn } from '../../utils/cn';
import { Page, PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button, IconButton } from '../../components/ui/Button';
import { FormField, Select, Textarea } from '../../components/ui/Form';
import { Alert, EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { ConfirmDialog } from '../../components/ui/Dialog';
import { Markdown } from '../../components/learning/Markdown';
import { learningBase } from './CoursesPage';
import type { ChatMessage, CourseDetail, RagSource } from '../../types/learning';

export const StudyAssistantPage: React.FC = () => {
  const role = useAuthStore((s) => s.user?.role);
  const base = learningBase(role);
  const [params, setParams] = useSearchParams();
  const courseId = params.get('course') ?? '';
  const threadId = params.get('thread') ?? '';

  const courses = useApiQuery(coursesApi.list, []);
  const status = useApiQuery(assistantApi.status, []);
  const course = useApiQuery(courseId ? () => coursesApi.get(courseId) : null, [courseId]);
  const threads = useApiQuery(courseId ? () => assistantApi.threads(courseId) : null, [courseId]);

  const [moduleId, setModuleId] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  /** A thread this page just created: its messages are already on screen. */
  const createdThread = useRef<string | null>(null);

  const setParam = (key: string, value: string | null) =>
    setParams(
      (p) => {
        if (value) p.set(key, value);
        else p.delete(key);
        if (key === 'course') p.delete('thread');
        return p;
      },
      { replace: true }
    );

  // Default to the first course.
  useEffect(() => {
    if (!courseId && courses.data?.length) setParam('course', courses.data[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, courses.data]);

  // Load the selected conversation.
  useEffect(() => {
    let cancelled = false;
    if (!threadId) {
      setMessages([]);
      return;
    }
    if (createdThread.current === threadId) {
      createdThread.current = null;
      return;
    }
    setLoadingThread(true);
    assistantApi
      .thread(threadId)
      .then((t) => {
        if (cancelled) return;
        setMessages(t.messages);
        setModuleId(t.module?.id ?? '');
      })
      .catch((err) => {
        if (!cancelled) {
          toast.error(getErrorMessage(err, 'The conversation could not be loaded.'));
          setParam('thread', null);
        }
      })
      .finally(() => !cancelled && setLoadingThread(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const send = async (text?: string) => {
    const message = (text ?? draft).trim();
    if (message.length < 2 || !courseId || sending) return;
    const optimistic: ChatMessage = { id: `tmp-${Date.now()}`, role: 'USER', content: message, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, optimistic]);
    setDraft('');
    setSending(true);
    try {
      const res = await assistantApi.chat({ courseId, moduleId: moduleId || null, threadId: threadId || null, message });
      setMessages((m) => [...m.filter((x) => x.id !== optimistic.id), res.userMessage, res.assistantMessage]);
      if (res.threadId !== threadId) {
        // Keep the loaded messages; just record the new thread id.
        createdThread.current = res.threadId;
        setParams((p) => { p.set('thread', res.threadId); return p; }, { replace: true });
      }
      threads.reload();
    } catch (err) {
      setMessages((m) => m.filter((x) => x.id !== optimistic.id));
      setDraft(message);
      toast.error(getErrorMessage(err, 'The assistant could not answer right now.'));
    } finally {
      setSending(false);
    }
  };

  const removeThread = async () => {
    if (!deleting) return;
    try {
      await assistantApi.deleteThread(deleting);
      if (deleting === threadId) setParam('thread', null);
      threads.reload();
      toast.success('Conversation deleted');
    } catch (err) {
      toast.error(getErrorMessage(err, 'The conversation could not be deleted.'));
    } finally {
      setDeleting(null);
    }
  };

  const waking = status.data?.status === 'starting';
  // Waking up is not "offline": the first question wakes the service, so keep the input enabled.
  const unavailable = Boolean(status.data && !status.data.available && !waking);
  const suggestions = useMemo(() => buildSuggestions(course.data, moduleId), [course.data, moduleId]);

  return (
    <Page>
      <PageHeader
        title="Study assistant"
        description="Ask questions about your course. Answers come from your syllabus, notes and study materials, with sources you can check."
      />

      {waking && (
        <Alert tone="info" title="The study assistant is waking up">
          It was idle and is starting again — this takes about a minute. You can ask your question now; if it does not
          answer, try again shortly.
        </Alert>
      )}
      {unavailable && (
        <Alert tone="warning" title="The study assistant is offline">
          The AI service is not running or not configured yet. You can still read your course materials in the meantime.
        </Alert>
      )}

      <div className="grid min-h-0 grid-cols-1 gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* ---- Sidebar: course, module, conversations ---- */}
        <Card className="h-fit space-y-4">
          {courses.isLoading ? (
            <Skeleton className="h-24" />
          ) : courses.error ? (
            <ErrorState message={courses.error} onRetry={courses.reload} className="py-4" />
          ) : !courses.data?.length ? (
            <EmptyState compact icon={BookOpen} title="No courses" description="You need to be enrolled in a course to use the assistant." />
          ) : (
            <>
              <FormField label="Course">
                <Select value={courseId} onChange={(e) => { setParam('course', e.target.value); setModuleId(''); }}>
                  {courses.data.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Focus" hint="Narrow answers to one module, or search the whole course.">
                <Select value={moduleId} onChange={(e) => setModuleId(e.target.value)} disabled={!course.data}>
                  <option value="">Whole course</option>
                  {course.data?.modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      Module {m.number} — {m.title}
                    </option>
                  ))}
                </Select>
              </FormField>
              <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
                <h2 className="text-[13px] font-semibold text-fg">Conversations</h2>
                <Button size="sm" variant="secondary" leftIcon={<MessageSquarePlus />} onClick={() => setParam('thread', null)}>
                  New
                </Button>
              </div>
              {threads.isLoading ? (
                <Skeleton className="h-16" />
              ) : !threads.data?.length ? (
                <p className="text-xs text-fg-subtle">No saved conversations for this course yet.</p>
              ) : (
                <ul className="-mx-2 max-h-80 space-y-0.5 overflow-y-auto">
                  {threads.data.map((t) => (
                    <li key={t.id} className="group flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setParam('thread', t.id)}
                        aria-current={t.id === threadId ? 'true' : undefined}
                        className={cn(
                          'min-w-0 flex-1 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors',
                          t.id === threadId ? 'bg-brand-soft text-brand-text' : 'text-fg hover:bg-subtle'
                        )}
                      >
                        <span className="block truncate font-medium">{t.title}</span>
                        <span className="block truncate text-xs text-fg-subtle">
                          {t.module ? `Module ${t.module.number} · ` : ''}
                          {formatTimestamp(t.updatedAt, 'd MMM, HH:mm')}
                        </span>
                      </button>
                      <IconButton label={`Delete conversation ${t.title}`} icon={<Trash2 />} size="sm" className="opacity-60 group-hover:opacity-100" onClick={() => setDeleting(t.id)} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </Card>

        {/* ---- Chat ---- */}
        <Card flush className="flex min-h-[60vh] flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite" aria-busy={sending}>
            {loadingThread ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-2/3" />
                <Skeleton className="ml-auto h-10 w-1/2" />
                <Skeleton className="h-24 w-3/4" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-text">
                  <Sparkles className="size-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-fg">{course.data ? `Ask anything about ${course.data.code}` : 'Choose a course to start'}</p>
                <p className="mt-1 max-w-md text-[13px] text-fg-subtle">
                  The assistant explains concepts, works through examples and quizzes you — using only what your faculty has published for this course.
                </p>
                {suggestions.length > 0 && (
                  <div className="mt-5 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={sending || Boolean(unavailable)}
                        onClick={() => send(s)}
                        className="rounded-lg border border-line bg-card px-3 py-2.5 text-left text-[13px] text-fg-muted shadow-xs hover:border-line-strong hover:text-fg disabled:opacity-50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              messages.map((m) => <MessageBubble key={m.id} message={m} materialsLink={`${base}/courses/${courseId}?tab=materials`} />)
            )}
            {sending && (
              <div className="flex items-center gap-2 text-[13px] text-fg-subtle">
                <Loader2 className="size-4 animate-spin" aria-hidden /> Searching your course materials…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            className="border-t border-line p-3 sm:p-4"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <div className="flex items-end gap-2">
              <Textarea
                aria-label="Your question"
                rows={2}
                maxLength={2000}
                value={draft}
                placeholder={course.data ? `Ask about ${course.data.name}…` : 'Choose a course first'}
                disabled={!courseId || Boolean(unavailable)}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                className="min-h-[44px] resize-none"
              />
              <Button type="submit" aria-label="Send" loading={sending} disabled={draft.trim().length < 2 || !courseId || Boolean(unavailable)} leftIcon={<SendHorizonal />}>
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>
            <p className="mt-1.5 text-[11px] text-fg-subtle">Enter to send · Shift+Enter for a new line · AI answers can be wrong — check the cited sources.</p>
          </form>
        </Card>
      </div>

      <ConfirmDialog open={Boolean(deleting)} title="Delete this conversation?" confirmLabel="Delete" onCancel={() => setDeleting(null)} onConfirm={removeThread}>
        The conversation and its messages will be permanently removed.
      </ConfirmDialog>
    </Page>
  );
};

function MessageBubble({ message, materialsLink }: { message: ChatMessage; materialsLink: string }) {
  const isUser = message.role === 'USER';
  const sources = message.sources?.items ?? [];
  const notGrounded = !isUser && message.sources?.route === 'course' && message.sources?.grounded === false;
  return (
    <div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      <span
        aria-hidden
        className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', isUser ? 'bg-subtle text-fg-muted' : 'bg-brand-soft text-brand-text')}
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </span>
      <div className={cn('min-w-0 max-w-[85%] space-y-2', isUser && 'text-right')}>
        <div className={cn('inline-block rounded-2xl px-4 py-2.5 text-left', isUser ? 'bg-brand text-fg-inverse' : 'border border-line bg-card')}>
          <span className="sr-only">{isUser ? 'You said:' : 'Assistant:'}</span>
          {isUser ? <p className="whitespace-pre-wrap text-sm">{message.content}</p> : <Markdown>{message.content}</Markdown>}
        </div>
        {notGrounded && <Badge tone="warning">Not from your course materials</Badge>}
        {sources.length > 0 && <Sources sources={sources} materialsLink={materialsLink} />}
      </div>
    </div>
  );
}

function Sources({ sources, materialsLink }: { sources: RagSource[]; materialsLink: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="text-left">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded text-xs font-medium text-fg-muted hover:text-fg"
      >
        <BookOpen className="size-3.5" aria-hidden />
        {sources.length} source{sources.length === 1 ? '' : 's'} from course materials
        <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <ol className="mt-2 space-y-2">
          {sources.map((s, i) => (
            <li key={`${s.materialId}-${i}`} className="rounded-lg border border-line bg-subtle/60 px-3 py-2">
              <p className="text-xs font-semibold text-fg">
                [{i + 1}] {s.title}
                {s.moduleNumber ? <span className="font-normal text-fg-subtle"> · Module {s.moduleNumber}</span> : null}
              </p>
              <p className="mt-0.5 line-clamp-3 text-xs text-fg-muted">{s.snippet}</p>
            </li>
          ))}
          <li>
            <Link to={materialsLink} className="text-xs font-medium text-brand-text hover:underline">
              Open study materials →
            </Link>
          </li>
        </ol>
      )}
    </div>
  );
}

function buildSuggestions(course: CourseDetail | undefined, moduleId: string): string[] {
  if (!course?.modules.length) return [];
  const mod = course.modules.find((m) => m.id === moduleId) ?? course.modules[0];
  const topic = mod.topics[0] ?? mod.title;
  const second = mod.topics[1] ?? mod.title;
  return [
    `Summarise the key ideas of Module ${mod.number}: ${mod.title}`,
    `Explain "${topic}" with a worked example`,
    `Give me 5 exam-style practice questions on ${mod.title}`,
    `What is the difference between ${topic} and ${second}?`,
  ];
}
