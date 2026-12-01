'use client';

import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { useWorkoutForEdit } from '../hooks/use-workout-for-edit';
import { WorkoutEditorForm } from './workout-editor-form';
import { WorkoutEditorSkeleton } from './workout-editor-skeleton';
import { WorkoutNotFound } from './workout-not-found';

type WorkoutEditContentProps = {
  workoutId: string;
};

const HTTP_NOT_FOUND = 404;

export function WorkoutEditContent({ workoutId }: WorkoutEditContentProps): ReactElement {
  const workout = useWorkoutForEdit(workoutId);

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
