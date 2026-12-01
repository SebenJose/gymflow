'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Workout } from '@/features/workouts';
import { listWorkoutsOfStudent } from '../services/instructor-service';

export function useStudentWorkouts(studentId: string): UseAsyncResult<Workout[]> {
  return useAsync(() => listWorkoutsOfStudent(studentId));
}
