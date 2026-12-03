'use client';

import { Download, Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { useStudentList } from '../hooks/use-student-list';
import type { Student } from '../schemas/student-schema';
import { trainedToday } from '../utils/student-activity';
import { StudentFilterChips } from './student-filter-chips';
import { StudentPagination } from './student-pagination';
import { StudentSearch } from './student-search';
import { StudentTable } from './student-table';

type StudentsContentProps = {
  title: string;
  students: readonly Student[];
};

function describeStudents(students: readonly Student[], today: string): string {
  const trained = students.filter((student) => trainedToday(student, today)).length;
  const followed = students.length === 1 ? 'aluno acompanhado' : 'alunos acompanhados';
  return `${students.length} ${followed} · ${trained} ${trained === 1 ? 'treinou' : 'treinaram'} hoje`;
}

export function StudentsContent({ title, students }: StudentsContentProps): ReactElement {
  const list = useStudentList(students);
  const { page } = list;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={title}
        subtitle={describeStudents(students, list.today)}
        actions={
          <Button variant="secondary" onClick={list.exportCsv} disabled={page.total === 0}>
            <Download aria-hidden="true" className="size-4" />
            Exportar
          </Button>
        }
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <StudentSearch value={list.query} onChange={list.setQuery} />
        <StudentFilterChips value={list.filter} counts={list.counts} onChange={list.setFilter} />
      </div>
      {page.total === 0 ? (
        <Card>
          <EmptyState
            icon={Users}
            title="Nenhum aluno encontrado"
            description="Confira a busca ou escolha outro filtro."
          />
        </Card>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <StudentTable students={page.items} today={list.today} />
          <StudentPagination page={page} onChange={list.setPage} />
        </div>
      )}
    </div>
  );
}
