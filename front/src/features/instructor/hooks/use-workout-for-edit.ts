'use client';

import { getWorkout, type Workout } from '@/features/workouts';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';

export function useWorkoutForEdit(workoutId: string): UseAsyncResult<Workout> {
  return useAsync(() => getWorkout(workoutId));
}
