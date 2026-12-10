// ============================================
// Course detail — syllabus modules, study materials and textbooks.
// Faculty teaching the course (and admins) can add, edit and remove content;
// published materials are indexed into the study assistant's knowledge base.
// ============================================

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  CircleDashed,
  Clock,
  ExternalLink,
  EyeOff,
  FileText,
  Layers,
  Library,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MaterialType, Role, TextbookKind } from '@college-erp/shared';
import { coursesApi, toFormData } from '../../api/courses.api';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useAuthStore } from '../../stores/auth.store';
import { getErrorMessage } from '../../utils/errors';
import { formatTimestamp, fullName } from '../../utils/format';
import { MATERIAL_TYPES, materialMeta } from '../../constants/learning';
import { Page } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button, ButtonLink, IconButton } from '../../components/ui/Button';
import { FormField, Input, Select, Textarea } from '../../components/ui/Form';
import { Tabs } from '../../components/ui/Tabs';
import { Dialog, ConfirmDialog } from '../../components/ui/Dialog';
import { Menu, MenuItem, MenuSeparator } from '../../components/ui/Menu';
import { Tooltip } from '../../components/ui/Tooltip';
import { Alert, EmptyState, ErrorState, PageSkeleton } from '../../components/ui/States';
import { Markdown } from '../../components/learning/Markdown';
import { FileChip } from '../../components/learning/FileChip';
import { FileInput } from '../../components/learning/FileInput';
import { learningBase } from './CoursesPage';
import type { CourseDetail, CourseModule, StudyMaterial, Textbook } from '../../types/learning';

type TabValue = 'syllabus' | 'materials' | 'textbooks';

export const CourseDetailPage: React.FC = () => {
  const { courseId = '' } = useParams();
  const role = useAuthStore((s) => s.user?.role);
  const base = learningBase(role);
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as TabValue) || 'syllabus';
  const setTab = (t: TabValue) => setParams((p) => { p.set('tab', t); return p; }, { replace: true });

  const { data: course, error, isLoading, reload } = useApiQuery(() => coursesApi.get(courseId), [courseId]);
  const [reindexing, setReindexing] = useState(false);

  const reindex = async () => {
    setReindexing(true);
    try {
      const r = await coursesApi.reindexCourse(courseId);
      if (r.failed) toast.error(`${r.indexed ?? 0} indexed, ${r.failed} failed — check the material status badges.`);
      else toast.success(`${r.indexed ?? 0} of ${r.total} materials indexed for the study assistant`);
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Re-indexing failed.'));
    } finally {
      setReindexing(false);
    }
  };

  if (isLoading) return <PageSkeleton />;
  if (error || !course) {
    return (
      <Page>
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      </Page>
    );
  }

  const canManage = course.canManage;
  const backTo = role === Role.ADMIN ? '/admin/courses' : `${base}/courses`;

  return (
    <Page>
      <div className="space-y-3">
        <Link to={backTo} className="inline-flex items-center gap-1.5 text-[13px] text-fg-subtle hover:text-fg">
          <ArrowLeft className="size-4" aria-hidden /> All courses
        </Link>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="brand" className="font-mono">
                {course.code}
              </Badge>
              <Badge>{course.department.name}</Badge>
              <Badge>Semester {course.semester}</Badge>
              <Badge>{course.credits} credits</Badge>
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-fg sm:text-2xl">{course.name}</h1>
            {course.description && <p className="mt-1 max-w-3xl text-sm text-fg-muted">{course.description}</p>}
            {course.sections.length > 0 && (
              <p className="mt-1.5 text-xs text-fg-subtle">
                {course.sections.map((s) => `Section ${s.name} (${s.academicYear}) — ${fullName(s.faculty.user)}`).join(' · ')}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {canManage && (
              <Button variant="secondary" leftIcon={<RefreshCw />} loading={reindexing} onClick={reindex}>
                Re-index for assistant
              </Button>
            )}
            {role !== Role.ADMIN && (
              <ButtonLink to={`${base}/assistant?course=${course.id}`} variant="primary" leftIcon={<Sparkles />}>
                Ask the study assistant
              </ButtonLink>
            )}
          </div>
        </div>
      </div>

      <Tabs
        label="Course content"
        idPrefix="course"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'syllabus', label: 'Syllabus', count: course.modules.length },
          { value: 'materials', label: 'Study materials', count: course.materials.length },
          { value: 'textbooks', label: 'Textbooks', count: course.textbooks.length },
        ]}
      />

      <div role="tabpanel" id="course-panel" aria-labelledby={`course-tab-${tab}`}>
        {tab === 'syllabus' && <SyllabusTab course={course} canManage={canManage} onChanged={reload} onOpenMaterials={() => setTab('materials')} />}
        {tab === 'materials' && <MaterialsTab course={course} canManage={canManage} onChanged={reload} />}
        {tab === 'textbooks' && <TextbooksTab course={course} canManage={canManage} onChanged={reload} />}
      </div>
    </Page>
  );
};

// =====================================================================
// Syllabus
// =====================================================================

function SyllabusTab({ course, canManage, onChanged, onOpenMaterials }: { course: CourseDetail; canManage: boolean; onChanged: () => void; onOpenMaterials: () => void }) {
  const [editing, setEditing] = useState<CourseModule | 'new' | null>(null);
  const [deleting, setDeleting] = useState<CourseModule | null>(null);
  const [busy, setBusy] = useState(false);
  const totalHours = course.modules.reduce((s, m) => s + (m.hours ?? 0), 0);
  const materialCount = (moduleId: string) => course.materials.filter((m) => m.moduleId === moduleId).length;

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await coursesApi.deleteModule(deleting.id);
      toast.success('Module deleted');
      setDeleting(null);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, 'The module could not be deleted.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-fg-muted">
          {course.modules.length} modules{totalHours ? ` · ${totalHours} contact hours` : ''}
        </p>
        {canManage && (
          <Button leftIcon={<Plus />} onClick={() => setEditing('new')}>
            Add module
          </Button>
        )}
      </div>

      {course.modules.length === 0 ? (
        <Card>
          <EmptyState icon={Layers} title="No syllabus modules yet" description={canManage ? 'Add the units of this course to organise its materials.' : 'Your faculty has not published the syllabus yet.'} />
        </Card>
      ) : (
        <ol className="space-y-3">
          {course.modules.map((m) => (
            <li key={m.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-sm font-semibold text-brand-text">
                      {m.number}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-semibold leading-6 text-fg">{m.title}</h2>
                      <p className="flex flex-wrap items-center gap-x-3 text-xs text-fg-subtle">
                        {m.hours ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5" aria-hidden /> {m.hours} hours
                          </span>
                        ) : null}
                        <button type="button" onClick={onOpenMaterials} className="inline-flex items-center gap-1 hover:text-fg">
                          <FileText className="size-3.5" aria-hidden /> {materialCount(m.id)} materials
                        </button>
                      </p>
                    </div>
                  </div>
                  {canManage && (
                    <Menu trigger={(p) => <IconButton {...p} label={`Actions for module ${m.number}`} icon={<MoreHorizontal />} size="sm" />}>
                      <MenuItem icon={Pencil} onClick={() => setEditing(m)}>
                        Edit module
                      </MenuItem>
                      <MenuSeparator />
                      <MenuItem icon={Trash2} tone="danger" onClick={() => setDeleting(m)}>
                        Delete module
                      </MenuItem>
                    </Menu>
                  )}
                </div>
                {m.description && <p className="mt-3 text-[13px] text-fg-muted">{m.description}</p>}
                {m.topics.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Topics">
                    {m.topics.map((t) => (
                      <li key={t} className="rounded-md bg-subtle px-2 py-1 text-xs text-fg-muted ring-1 ring-inset ring-line">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </li>
          ))}
        </ol>
      )}

      {editing && (
        <ModuleDialog
          courseId={course.id}
          module={editing === 'new' ? null : editing}
          nextNumber={Math.max(0, ...course.modules.map((m) => m.number)) + 1}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            onChanged();
          }}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete module ${deleting?.number}?`}
        confirmLabel="Delete module"
        loading={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      >
        “{deleting?.title}” will be removed. Its study materials are kept but no longer linked to a module.
      </ConfirmDialog>
    </div>
  );
}

interface ModuleValues {
  number: number;
  title: string;
  hours: string;
  description: string;
  topics: string;
}

function ModuleDialog({ courseId, module, nextNumber, onClose, onSaved }: { courseId: string; module: CourseModule | null; nextNumber: number; onClose: () => void; onSaved: () => void }) {
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ModuleValues>({
    defaultValues: {
      number: module?.number ?? nextNumber,
      title: module?.title ?? '',
      hours: module?.hours ? String(module.hours) : '',
      description: module?.description ?? '',
      topics: module?.topics.join('\n') ?? '',
    },
  });

  const submit = handleSubmit(async (v) => {
    setError('');
    const payload = {
      number: Number(v.number),
      title: v.title.trim(),
      description: v.description.trim(),
      hours: v.hours ? Number(v.hours) : undefined,
      topics: v.topics.split('\n').map((t) => t.trim()).filter(Boolean),
    };
    try {
      if (module) await coursesApi.updateModule(module.id, payload);
      else await coursesApi.createModule(courseId, payload);
      toast.success(module ? 'Module updated' : 'Module added');
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err, 'The module could not be saved.'));
    }
  });

  return (
    <Dialog
      open
      onClose={onClose}
      variant="sheet"
      size="lg"
      title={module ? `Edit module ${module.number}` : 'Add module'}
      description="Modules are the units of the syllabus. Topics help students and the study assistant navigate the course."
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={submit} loading={isSubmitting}>
            {module ? 'Save changes' : 'Add module'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
          <FormField label="Number" required error={errors.number?.message}>
            <Input type="number" min={1} max={20} {...register('number', { required: 'Required', min: { value: 1, message: '1–20' }, max: { value: 20, message: '1–20' } })} />
          </FormField>
          <FormField label="Title" required error={errors.title?.message}>
            <Input maxLength={200} {...register('title', { required: 'Enter a title', validate: (v) => v.trim().length >= 3 || 'At least 3 characters' })} />
          </FormField>
        </div>
        <FormField label="Contact hours" hint="Optional">
          <Input type="number" min={1} max={200} {...register('hours')} />
        </FormField>
        <FormField label="Description" hint="Optional — one or two sentences.">
          <Textarea rows={3} maxLength={2000} {...register('description')} />
        </FormField>
        <FormField label="Topics" hint="One topic per line.">
          <Textarea rows={7} {...register('topics')} />
        </FormField>
        {error && <Alert tone="danger">{error}</Alert>}
      </form>
    </Dialog>
  );
}

// =====================================================================
// Study materials
// =====================================================================

function IndexBadge({ material }: { material: StudyMaterial }) {
  if (!material.isPublished) return <Badge icon={EyeOff}>Draft</Badge>;
  if (material.indexStatus === 'INDEXED') {
    return (
      <Tooltip side="bottom" content={`${material.chunkCount ?? 0} chunks · indexed ${formatTimestamp(material.indexedAt ?? null, 'd MMM, HH:mm')}`}>
        <span tabIndex={0}>
          <Badge tone="success" icon={CheckCircle2}>
            In assistant
          </Badge>
        </span>
      </Tooltip>
    );
  }
  if (material.indexStatus === 'FAILED') {
    return (
      <Tooltip side="bottom" content={material.indexError ?? 'Indexing failed'}>
        <span tabIndex={0}>
          <Badge tone="danger" icon={AlertTriangle}>
            Index failed
          </Badge>
        </span>
      </Tooltip>
    );
  }
  return <Badge icon={CircleDashed}>{material.content || material.file ? 'Not indexed' : 'Link only'}</Badge>;
}

function MaterialsTab({ course, canManage, onChanged }: { course: CourseDetail; canManage: boolean; onChanged: () => void }) {
  const [moduleFilter, setModuleFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [reading, setReading] = useState<StudyMaterial | null>(null);
  const [editing, setEditing] = useState<StudyMaterial | 'new' | null>(null);
  const [deleting, setDeleting] = useState<StudyMaterial | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(
    () =>
      course.materials.filter(
        (m) =>
          (!moduleFilter || (moduleFilter === 'general' ? !m.moduleId : m.moduleId === moduleFilter)) &&
          (!typeFilter || m.type === typeFilter)
      ),
    [course.materials, moduleFilter, typeFilter]
  );

  // Group by module, in syllabus order; course-wide materials last.
  const groups = useMemo(() => {
    const out: { key: string; title: string; items: StudyMaterial[] }[] = [];
    for (const mod of course.modules) {
      const items = filtered.filter((m) => m.moduleId === mod.id);
      if (items.length) out.push({ key: mod.id, title: `Module ${mod.number} — ${mod.title}`, items });
    }
    const general = filtered.filter((m) => !m.moduleId);
    if (general.length) out.push({ key: 'general', title: 'Course-wide resources', items: general });
    return out;
  }, [course.modules, filtered]);

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await coursesApi.deleteMaterial(deleting.id);
      toast.success('Study material deleted');
      setDeleting(null);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, 'The material could not be deleted.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select aria-label="Filter by module" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="sm:w-72">
            <option value="">All modules</option>
            {course.modules.map((m) => (
              <option key={m.id} value={m.id}>
                Module {m.number} — {m.title}
              </option>
            ))}
            <option value="general">Course-wide resources</option>
          </Select>
          <Select aria-label="Filter by type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="sm:w-48">
            <option value="">All types</option>
            {MATERIAL_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
        {canManage && (
          <Button leftIcon={<Plus />} onClick={() => setEditing('new')}>
            Add material
          </Button>
        )}
      </div>

      {groups.length === 0 ? (
        <Card>
          <EmptyState icon={FileText} title={course.materials.length ? 'No materials match these filters' : 'No study materials yet'} description={canManage && !course.materials.length ? 'Upload notes, slides, lab manuals or links. Published materials are indexed for the study assistant.' : undefined} />
        </Card>
      ) : (
        groups.map((g) => (
          <section key={g.key} aria-label={g.title} className="space-y-2">
            <h2 className="text-[13px] font-semibold text-fg-muted">{g.title}</h2>
            <ul className="space-y-2">
              {g.items.map((m) => {
                const meta = materialMeta(m.type);
                const Icon = meta.icon;
                return (
                  <li key={m.id}>
                    <Card className="p-4">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-subtle text-fg-muted">
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-fg">{m.title}</h3>
                              <p className="text-xs text-fg-subtle">
                                {meta.label}
                                {m.section ? ` · Section ${m.section.name} only` : ''}
                                {m.uploadedBy ? ` · ${fullName(m.uploadedBy)}` : ''} · {formatTimestamp(m.updatedAt)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {canManage && <IndexBadge material={m} />}
                              {canManage && (
                                <Menu trigger={(p) => <IconButton {...p} label={`Actions for ${m.title}`} icon={<MoreHorizontal />} size="sm" />}>
                                  <MenuItem icon={Pencil} onClick={() => setEditing(m)}>
                                    Edit
                                  </MenuItem>
                                  <MenuSeparator />
                                  <MenuItem icon={Trash2} tone="danger" onClick={() => setDeleting(m)}>
                                    Delete
                                  </MenuItem>
                                </Menu>
                              )}
                            </div>
                          </div>
                          {m.description && <p className="mt-1.5 text-[13px] text-fg-muted">{m.description}</p>}
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            {m.content && (
                              <Button variant="secondary" size="sm" leftIcon={<BookOpen />} onClick={() => setReading(m)}>
                                Read
                              </Button>
                            )}
                            {m.file && <FileChip file={m.file} path={coursesApi.materialFileUrl(m.id)} />}
                            {m.externalUrl && (
                              <a
                                href={m.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[13px] font-medium text-brand-text hover:underline"
                              >
                                <ExternalLink className="size-3.5" aria-hidden /> Open link
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}

      <Dialog
        open={Boolean(reading)}
        onClose={() => setReading(null)}
        variant="sheet"
        size="lg"
        className="sm:max-w-3xl"
        title={reading?.title ?? ''}
        description={reading?.module ? `Module ${reading.module.number} — ${reading.module.title}` : undefined}
      >
        {reading?.content && <Markdown>{reading.content}</Markdown>}
      </Dialog>

      {editing && (
        <MaterialDialog
          course={course}
          material={editing === 'new' ? null : editing}
          defaultModuleId={moduleFilter && moduleFilter !== 'general' ? moduleFilter : ''}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            onChanged();
          }}
        />
      )}
      <ConfirmDialog open={Boolean(deleting)} title="Delete this material?" confirmLabel="Delete" loading={busy} onCancel={() => setDeleting(null)} onConfirm={remove}>
        “{deleting?.title}” and its file will be removed for all students and from the study assistant.
      </ConfirmDialog>
    </div>
  );
}

interface MaterialValues {
  title: string;
  type: MaterialType;
  moduleId: string;
  sectionId: string;
  description: string;
  content: string;
  externalUrl: string;
  isPublished: boolean;
}

function MaterialDialog({ course, material, defaultModuleId, onClose, onSaved }: { course: CourseDetail; material: StudyMaterial | null; defaultModuleId: string; onClose: () => void; onSaved: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const sections = course.sections.filter((s) => course.manageableSectionIds.includes(s.id));
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<MaterialValues>({
    defaultValues: {
      title: material?.title ?? '',
      type: material?.type ?? MaterialType.NOTES,
      moduleId: material?.moduleId ?? defaultModuleId,
      sectionId: material?.sectionId ?? '',
      description: material?.description ?? '',
      content: material?.content ?? '',
      externalUrl: material?.externalUrl ?? '',
      isPublished: material?.isPublished ?? true,
    },
  });
  const content = watch('content');

  const submit = handleSubmit(async (v) => {
    setError('');
    if (!v.content.trim() && !v.externalUrl.trim() && !file && !material?.file) {
      setError('Add notes text, a link or a file.');
      return;
    }
    const form = toFormData(
      {
        title: v.title.trim(),
        type: v.type,
        moduleId: v.moduleId,
        sectionId: v.sectionId,
        description: v.description.trim(),
        content: v.content,
        externalUrl: v.externalUrl.trim(),
        isPublished: v.isPublished,
      },
      file
    );
    try {
      const saved = material ? await coursesApi.updateMaterial(material.id, form) : await coursesApi.createMaterial(course.id, form);
      if (saved.isPublished && saved.indexStatus === 'FAILED') {
        toast.error(`Saved, but indexing for the assistant failed: ${saved.indexError ?? 'unknown error'}`);
      } else {
        toast.success(material ? 'Material updated' : 'Material added');
      }
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err, 'The material could not be saved.'));
    }
  });

  return (
    <Dialog
      open
      onClose={onClose}
      variant="sheet"
      size="lg"
      className="sm:max-w-2xl"
      title={material ? 'Edit study material' : 'Add study material'}
      description="Text and files of published materials are indexed so the study assistant can answer from them."
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={submit} loading={isSubmitting}>
            {material ? 'Save changes' : 'Add material'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Title" required error={errors.title?.message}>
          <Input maxLength={200} {...register('title', { required: 'Enter a title', validate: (v) => v.trim().length >= 3 || 'At least 3 characters' })} />
        </FormField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Type" required>
            <Select {...register('type')}>
              {MATERIAL_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Module">
            <Select {...register('moduleId')}>
              <option value="">Course-wide (no module)</option>
              {course.modules.map((m) => (
                <option key={m.id} value={m.id}>
                  Module {m.number} — {m.title}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <FormField label="Visible to" hint="Section-specific materials are only shown to (and answered from for) that section.">
          <Select {...register('sectionId')}>
            <option value="">All sections of {course.code}</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                Section {s.name} ({s.academicYear}) only
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Description" hint="Optional — what students will find in it.">
          <Textarea rows={2} maxLength={2000} {...register('description')} />
        </FormField>
        <FormField label="Notes" hint={`Markdown supported (headings, lists, tables, code). ${content.length.toLocaleString()} characters.`}>
          <Textarea rows={10} className="font-mono text-[13px]" {...register('content')} />
        </FormField>
        <FormField label="File" hint="The text of PDF, DOCX and PPTX files is extracted and indexed.">
          <FileInput file={file} onChange={setFile} onError={setError} existingName={material?.file?.fileName} />
        </FormField>
        <FormField label="External link" error={errors.externalUrl?.message} hint="Optional — e.g. an NPTEL lecture or a video.">
          <Input type="url" placeholder="https://" {...register('externalUrl', { validate: (v) => !v.trim() || /^https?:\/\//i.test(v.trim()) || 'Enter a full URL starting with http(s)://' })} />
        </FormField>
        <label className="flex items-center gap-2 text-sm text-fg">
          <input type="checkbox" className="size-4 accent-[var(--color-brand)]" {...register('isPublished')} />
          Published — visible to students and used by the study assistant
        </label>
        {error && <Alert tone="danger">{error}</Alert>}
      </form>
    </Dialog>
  );
}

// =====================================================================
// Textbooks
// =====================================================================

function TextbooksTab({ course, canManage, onChanged }: { course: CourseDetail; canManage: boolean; onChanged: () => void }) {
  const [editing, setEditing] = useState<Textbook | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Textbook | null>(null);
  const [busy, setBusy] = useState(false);
  const groups = [
    { kind: TextbookKind.TEXTBOOK, title: 'Prescribed textbooks', items: course.textbooks.filter((b) => b.kind === TextbookKind.TEXTBOOK) },
    { kind: TextbookKind.REFERENCE, title: 'Reference books', items: course.textbooks.filter((b) => b.kind === TextbookKind.REFERENCE) },
  ].filter((g) => g.items.length);

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await coursesApi.deleteTextbook(deleting.id);
      toast.success('Book removed');
      setDeleting(null);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, 'The book could not be removed.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Button leftIcon={<Plus />} onClick={() => setEditing('new')}>
            Add book
          </Button>
        </div>
      )}
      {groups.length === 0 ? (
        <Card>
          <EmptyState icon={Library} title="No textbooks listed" />
        </Card>
      ) : (
        groups.map((g) => (
          <Card key={g.kind} flush>
            <div className="border-b border-line px-5 py-4">
              <CardHeader title={g.title} icon={Library} />
            </div>
            <ul className="divide-y divide-line">
              {g.items.map((b) => (
                <li key={b.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-fg">
                      {b.url ? (
                        <a href={b.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {b.title}
                        </a>
                      ) : (
                        b.title
                      )}
                    </p>
                    <p className="text-[13px] text-fg-muted">{b.authors}</p>
                    <p className="text-xs text-fg-subtle">
                      {[b.publisher, b.edition && `${b.edition} edition`, b.year, b.isbn && `ISBN ${b.isbn}`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  {canManage && (
                    <Menu trigger={(p) => <IconButton {...p} label={`Actions for ${b.title}`} icon={<MoreHorizontal />} size="sm" />}>
                      <MenuItem icon={Pencil} onClick={() => setEditing(b)}>
                        Edit
                      </MenuItem>
                      <MenuSeparator />
                      <MenuItem icon={Trash2} tone="danger" onClick={() => setDeleting(b)}>
                        Remove
                      </MenuItem>
                    </Menu>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        ))
      )}
      {editing && (
        <TextbookDialog
          courseId={course.id}
          book={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            onChanged();
          }}
        />
      )}
      <ConfirmDialog open={Boolean(deleting)} title="Remove this book?" confirmLabel="Remove" loading={busy} onCancel={() => setDeleting(null)} onConfirm={remove}>
        “{deleting?.title}” will be removed from the course's book list.
      </ConfirmDialog>
    </div>
  );
}

interface TextbookValues {
  title: string;
  authors: string;
  publisher: string;
  edition: string;
  year: string;
  isbn: string;
  kind: TextbookKind;
  url: string;
}

function TextbookDialog({ courseId, book, onClose, onSaved }: { courseId: string; book: Textbook | null; onClose: () => void; onSaved: () => void }) {
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<TextbookValues>({
    defaultValues: {
      title: book?.title ?? '',
      authors: book?.authors ?? '',
      publisher: book?.publisher ?? '',
      edition: book?.edition ?? '',
      year: book?.year ? String(book.year) : '',
      isbn: book?.isbn ?? '',
      kind: book?.kind ?? TextbookKind.TEXTBOOK,
      url: book?.url ?? '',
    },
  });

  useEffect(() => setError(''), [book]);

  const submit = handleSubmit(async (v) => {
    setError('');
    const payload = {
      title: v.title.trim(),
      authors: v.authors.trim(),
      publisher: v.publisher.trim() || undefined,
      edition: v.edition.trim() || undefined,
      year: v.year ? Number(v.year) : undefined,
      isbn: v.isbn.trim() || undefined,
      kind: v.kind,
      url: v.url.trim() || undefined,
    };
    try {
      if (book) await coursesApi.updateTextbook(book.id, payload);
      else await coursesApi.createTextbook(courseId, payload);
      toast.success(book ? 'Book updated' : 'Book added');
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err, 'The book could not be saved.'));
    }
  });

  return (
    <Dialog
      open
      onClose={onClose}
      variant="sheet"
      size="lg"
      title={book ? 'Edit book' : 'Add book'}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={submit} loading={isSubmitting}>
            {book ? 'Save changes' : 'Add book'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Title" required error={errors.title?.message}>
          <Input {...register('title', { required: 'Enter the title' })} />
        </FormField>
        <FormField label="Authors" required error={errors.authors?.message}>
          <Input {...register('authors', { required: 'Enter the authors' })} />
        </FormField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Type">
            <Select {...register('kind')}>
              <option value={TextbookKind.TEXTBOOK}>Prescribed textbook</option>
              <option value={TextbookKind.REFERENCE}>Reference book</option>
            </Select>
          </FormField>
          <FormField label="Publisher">
            <Input {...register('publisher')} />
          </FormField>
          <FormField label="Edition" hint="e.g. 4th">
            <Input maxLength={50} {...register('edition')} />
          </FormField>
          <FormField label="Year">
            <Input type="number" min={1900} max={2100} {...register('year')} />
          </FormField>
          <FormField label="ISBN">
            <Input maxLength={20} {...register('isbn')} />
          </FormField>
          <FormField label="Link" hint="Optional — publisher or library page.">
            <Input type="url" placeholder="https://" {...register('url')} />
          </FormField>
        </div>
        {error && <Alert tone="danger">{error}</Alert>}
      </form>
    </Dialog>
  );
}
