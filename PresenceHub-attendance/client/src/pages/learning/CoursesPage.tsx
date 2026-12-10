// ============================================
// Courses — students see the courses they are enrolled in; faculty see the
// courses they teach plus their department's catalogue.
// ============================================

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, FileText, Layers, Library, Sparkles } from 'lucide-react';
import { Role } from '@college-erp/shared';
import { coursesApi } from '../../api/courses.api';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useAuthStore } from '../../stores/auth.store';
import { Page, PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ButtonLink } from '../../components/ui/Button';
import { SearchInput, Select } from '../../components/ui/Form';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { fullName } from '../../utils/format';
import type { CourseSummary } from '../../types/learning';

export function learningBase(role?: string) {
  return role === Role.FACULTY ? '/faculty' : role === Role.ADMIN ? '/admin' : '/student';
}

export const CoursesPage: React.FC = () => {
  const role = useAuthStore((s) => s.user?.role);
  const isFaculty = role === Role.FACULTY;
  const base = learningBase(role);
  const { data, error, isLoading, reload } = useApiQuery(coursesApi.list, []);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'teaching' | 'department'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter((c) => {
      if (scope === 'teaching' && !c.teaching) return false;
      if (scope === 'department' && c.teaching) return false;
      return !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
    });
  }, [data, query, scope]);

  return (
    <Page>
      <PageHeader
        title={isFaculty ? 'Course content' : 'My courses'}
        description={
          isFaculty
            ? 'Syllabus modules, textbooks and study materials for the courses you teach. Published materials power the study assistant.'
            : 'Syllabus, textbooks and study materials for every course you are enrolled in.'
        }
        actions={
          <ButtonLink to={`${base}/assistant`} variant="secondary" leftIcon={<Sparkles />}>
            Study assistant
          </ButtonLink>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput value={query} onChange={setQuery} label="Search courses" placeholder="Search by name or code" className="sm:w-80" />
        {isFaculty && (
          <Select aria-label="Show" value={scope} onChange={(e) => setScope(e.target.value as typeof scope)} className="sm:w-56">
            <option value="all">All courses</option>
            <option value="teaching">Courses I teach</option>
            <option value="department">Department catalogue</option>
          </Select>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={BookOpen}
            title={data?.length ? 'No courses match your search' : 'No courses yet'}
            description={data?.length ? undefined : isFaculty ? 'Courses appear here once you are assigned a section.' : 'Courses appear here once you are enrolled in a section.'}
          />
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => (
            <li key={course.id}>
              <CourseCard course={course} to={`${base}/courses/${course.id}`} showScope={isFaculty} />
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
};

function CourseCard({ course, to, showScope }: { course: CourseSummary; to: string; showScope: boolean }) {
  const teachers = [...new Set(course.sections.map((s) => fullName(s.faculty.user)))];
  return (
    <Link
      to={to}
      className="group flex h-full flex-col rounded-xl border border-line bg-card p-5 shadow-xs transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="brand" className="font-mono">
            {course.code}
          </Badge>
          <Badge>Sem {course.semester}</Badge>
          <Badge>{course.credits} credits</Badge>
        </div>
        {showScope && <Badge tone={course.teaching ? 'success' : 'neutral'}>{course.teaching ? 'Teaching' : 'Department'}</Badge>}
      </div>
      <h2 className="mt-3 text-[15px] font-semibold leading-6 text-fg group-hover:text-brand-text">{course.name}</h2>
      <p className="mt-0.5 text-xs text-fg-subtle">{course.department.name}</p>
      {course.description && <p className="mt-2 line-clamp-2 text-[13px] text-fg-muted">{course.description}</p>}
      {teachers.length > 0 && <p className="mt-2 truncate text-xs text-fg-subtle">Faculty: {teachers.join(', ')}</p>}
      <div className="mt-auto pt-4">
       <div className="flex items-center justify-between gap-3 border-t border-line pt-3 text-xs text-fg-muted">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1">
            <Layers className="size-3.5" aria-hidden /> {course.counts.modules} modules
          </span>
          <span className="inline-flex items-center gap-1">
            <FileText className="size-3.5" aria-hidden /> {course.counts.materials} materials
          </span>
          <span className="inline-flex items-center gap-1">
            <Library className="size-3.5" aria-hidden /> {course.counts.textbooks} books
          </span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-fg-subtle group-hover:text-fg" aria-hidden />
       </div>
      </div>
    </Link>
  );
}
