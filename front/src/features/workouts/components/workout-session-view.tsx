'use client';

import type { ReactElement } from 'react';
import { idSchema } from '@/lib/id-schema';
import { WorkoutNotFound } from './workout-not-found';
import { WorkoutSessionContent } from './workout-session-content';

type WorkoutSessionViewProps = {
  workoutId: string;
};

// Id mal formado nem chega à API: a tela trata como ficha não encontrada, sem consultar.
export function WorkoutSessionView({ workoutId }: WorkoutSessionViewProps): ReactElement {
  if (!idSchema.safeParse(workoutId).success) return <WorkoutNotFound />;
  return <WorkoutSessionContent workoutId={workoutId} />;
}
