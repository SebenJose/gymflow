'use client';

import { Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { useStudents } from '../hooks/use-students';
import { StudentsContent } from './students-content';
import { StudentsSkeleton } from './students-skeleton';

const TITLE = 'Meus alunos';

// Lista de alunos do instrutor: carga, erro e vazio aqui; busca, filtros e tabela no conteúdo.
export function StudentsView(): ReactElement {
  const { students, error, reload } = useStudents();

  if (error !== undefined) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={TITLE} />
        <Card>
          <ErrorState message="Não foi possível carregar os alunos" onRetry={reload} />
        </Card>
      </div>
    );
  }
  if (students === undefined) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={TITLE} />
        <StudentsSkeleton />
      </div>
    );
  }
  if (students.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={TITLE} />
        <Card>
          <EmptyState
            icon={Users}
            title="Nenhum aluno"
            description="Ainda não há alunos cadastrados na academia."
          />
        </Card>
      </div>
    );
  }
  return <StudentsContent title={TITLE} students={students} />;
}
