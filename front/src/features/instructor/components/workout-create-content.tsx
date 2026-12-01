'use client';

import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { useStudent } from '../hooks/use-student';
import { StudentNotFound } from './student-not-found';
import { WorkoutEditorForm } from './workout-editor-form';
import { WorkoutEditorSkeleton } from './workout-editor-skeleton';

type WorkoutCreateContentProps = {
  studentId: string;
};

// Só monta o formulário com o aluno confirmado: a ficha nunca é criada para um id inexistente.
export function WorkoutCreateContent({ studentId }: WorkoutCreateContentProps): ReactElement {
  const student = useStudent(studentId);

  if (student.error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar o aluno" onRetry={student.reload} />
      </Card>
    );
  }
  if (student.data === undefined || student.isLoading) return <WorkoutEditorSkeleton />;
  if (student.data === null) return <StudentNotFound />;

  return <WorkoutEditorForm mode={{ kind: 'create', studentId }} studentName={student.data.name} />;
}
