'use client';

import { useMemo } from 'react';
import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import type { Workout } from '../schemas/workout-schema';
import { getWorkout } from '../services/workouts-service';
import { getCompletedExerciseIds } from '../utils/progress';
import { useExerciseToggle, type ExerciseToggle } from './use-exercise-toggle';
import { useTodayCompletions } from './use-today-completions';

export type UseWorkoutSessionResult = ExerciseToggle & {
  workout: Workout | undefined;
  error: ApiError | undefined;
  isLoading: boolean;
  reload: () => void;
};

const NO_COMPLETIONS: readonly never[] = [];

// Quem usa deve remontar este hook ao trocar de ficha (ex.: com `key={id}`): ele carrega uma vez.
export function useWorkoutSession(workoutId: string): UseWorkoutSessionResult {
  const workoutState = useAsync(() => getWorkout(workoutId));
  const completionsState = useTodayCompletions();
  const completions = completionsState.data ?? NO_COMPLETIONS;
  const baselineIds = useMemo(() => getCompletedExerciseIds(completions), [completions]);
  const toggle = useExerciseToggle(workoutId, baselineIds, workoutState.reload);

  const reload = (): void => {
    workoutState.reload();
    completionsState.reload();
  };

  return {
    ...toggle,
    workout: workoutState.data,
    error: workoutState.error ?? completionsState.error,
    isLoading: workoutState.isLoading || completionsState.isLoading,
    reload,
  };
}
