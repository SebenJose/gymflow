'use client';

import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { useBreadcrumbTrail } from '@/components/layout/use-breadcrumb-trail';
import { useWorkoutForEdit } from '../hooks/use-workout-for-edit';
import { WorkoutEditorForm } from './workout-editor-form';
import { WorkoutEditorSkeleton } from './workout-editor-skeleton';
import { WorkoutNotFound } from './workout-not-found';
import { STUDENTS_HREF } from '../constants/routes';

type WorkoutEditContentProps = {
  workoutId: string;
};

const HTTP_NOT_FOUND = 404;
export function WorkoutEditContent({ workoutId }: WorkoutEditContentProps): ReactElement {
  const workout = useWorkoutForEdit(workoutId);
  const editing = workout.data;
  useBreadcrumbTrail(
    editing === undefined
      ? undefined
      : [
          { label: 'Alunos', href: STUDENTS_HREF },
          { label: editing.student.name, href: `${STUDENTS_HREF}/${editing.student.id}` },
          { label: editing.name },
        ],
  );

  if (workout.error !== undefined) {
    if (workout.error.statusCode === HTTP_NOT_FOUND) return <WorkoutNotFound />;
    return (
      <Card>
        <ErrorState message="Não foi possível carregar a ficha" onRetry={workout.reload} />
      </Card>
    );
  }
  // Com dados antigos durante uma recarga, mostra o esqueleto: nunca o formulário com dados velhos.
  if (workout.data === undefined || workout.isLoading) return <WorkoutEditorSkeleton />;

  return (
    <WorkoutEditorForm
      mode={{ kind: 'edit', workout: workout.data }}
      studentName={workout.data.student.name}
    />
  );
}
