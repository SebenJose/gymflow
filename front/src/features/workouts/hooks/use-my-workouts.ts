'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Workout } from '../schemas/workout-schema';
import { listMyWorkouts } from '../services/workouts-service';

export function useMyWorkouts(): UseAsyncResult<Workout[]> {
  return useAsync(listMyWorkouts);
}
