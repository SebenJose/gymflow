'use client';

import { useMemo, useState } from 'react';
import { listStudentSessions } from '@/features/workouts';
import { getAcademyToday } from '@/lib/academy-time';
import { useAsync } from '@/lib/use-async';
import { lastStartByWorkout } from '../utils/workout-sequence';

/**
 * Último treino de cada ficha do aluno, a partir dos treinos dele. `undefined` enquanto carrega
 * ou se falhar: a lista de fichas segue sem essa informação, que é complementar.
 */
export function useLastWorkoutStarts(studentId: string): Map<string, string> | undefined {
  const [today] = useState(getAcademyToday);
  const sessions = useAsync(() => listStudentSessions(studentId, { to: today }));
  return useMemo(
    () => (sessions.data === undefined ? undefined : lastStartByWorkout(sessions.data)),
    [sessions.data],
  );
}
