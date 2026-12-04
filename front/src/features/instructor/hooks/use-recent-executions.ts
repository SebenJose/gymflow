'use client';

import { useMemo, useState } from 'react';
import { listStudentCompletions, listStudentSessions, type Workout } from '@/features/workouts';
import { getAcademyToday } from '@/lib/academy-time';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import { recentExecutions, type RecentExecution } from '../utils/recent-executions';
import { lastWorkoutWindowStart } from '../utils/workout-sequence';

export type UseRecentExecutionsResult = Pick<UseAsyncResult<unknown>, 'error' | 'reload'> & {
  // `undefined` enquanto carrega.
  executions: RecentExecution[] | undefined;
};

/** Últimas sessões do aluno nos mesmos 90 dias do "último treino" das fichas. */
export function useRecentExecutions(
  studentId: string,
  workouts: readonly Workout[],
): UseRecentExecutionsResult {
  const [today] = useState(getAcademyToday);
  const log = useAsync(async () => {
    const range = { from: lastWorkoutWindowStart(today), to: today };
    const [sessions, completions] = await Promise.all([
      listStudentSessions(studentId, range),
      listStudentCompletions(studentId, range),
    ]);
    return { sessions, completions };
  });
  const executions = useMemo(
    () => (log.data === undefined ? undefined : recentExecutions({ ...log.data, workouts }, today)),
    [log.data, workouts, today],
  );
  return { executions, error: log.error, reload: log.reload };
}
