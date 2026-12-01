'use client';

import type { ReactElement } from 'react';
import { workoutIdSchema } from '../schemas/workout-form-schema';
import { WorkoutEditContent } from './workout-edit-content';
import { WorkoutNotFound } from './workout-not-found';

type WorkoutEditViewProps = {
  workoutId: string;
};

// Id mal formado nem chega à API: a tela trata como ficha não encontrada.
export function WorkoutEditView({ workoutId }: WorkoutEditViewProps): ReactElement {
  if (!workoutIdSchema.safeParse(workoutId).success) return <WorkoutNotFound />;
  return <WorkoutEditContent workoutId={workoutId} />;
}
