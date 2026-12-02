'use client';

import { Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { useStudentSearch } from '../hooks/use-student-search';
import { useStudents } from '../hooks/use-students';
import { StudentSearch } from './student-search';
import { StudentTable } from './student-table';
import { StudentsSkeleton } from './students-skeleton';

// Lista de alunos do instrutor, com a contagem de fichas e busca por nome ou e-mail.
export function StudentsView(): ReactElement {
  const { rows, error, reload } = useStudents();
  const search = useStudentSearch(rows);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Meus alunos"
        subtitle={
          rows === undefined
            ? undefined
            : `${rows.length} ${rows.length === 1 ? 'aluno acompanhado' : 'alunos acompanhados'}`
        }
      />
      {error !== undefined ? (
        <Card>
          <ErrorState message="Não foi possível carregar os alunos" onRetry={reload} />
        </Card>
      ) : null}
      {error === undefined && search.results === undefined ? <StudentsSkeleton /> : null}
      {error === undefined && rows !== undefined && search.results !== undefined ? (
        <>
          {rows.length === 0 ? (
            <Card>
              <EmptyState
                icon={Users}
                title="Nenhum aluno"
                description="Ainda não há alunos cadastrados na academia."
              />
            </Card>
          ) : (
            <>
              <StudentSearch value={search.query} onChange={search.setQuery} />
              {search.results.length === 0 ? (
                <Card>
                  <EmptyState
                    icon={Users}
                    title="Nenhum aluno encontrado"
                    description="Confira o nome ou o e-mail digitado e tente de novo."
                  />
                </Card>
              ) : (
                <StudentTable rows={search.results} />
              )}
            </>
          )}
        </>
      ) : null}
    </div>
  );
}
