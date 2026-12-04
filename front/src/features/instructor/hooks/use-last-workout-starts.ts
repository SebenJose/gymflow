'use client';

import { useMemo, useState } from 'react';
import { listStudentSessions } from '@/features/workouts';
import { getAcademyToday } from '@/lib/academy-time';
import { useAsync } from '@/lib/use-async';
import { lastStartByWorkout, lastWorkoutWindowStart } from '../utils/workout-sequence';

/**
 * Último treino de cada ficha do aluno nos últimos 90 dias (a API não limita a lista, e o
 * histórico inteiro cresceria sem fim). `undefined` enquanto carrega
 * ou se falhar: a lista de fichas segue sem essa informação, que é complementar.
 */
export function useLastWorkoutStarts(studentId: string): Map<string, string> | undefined {
  const [today] = useState(getAcademyToday);
  const sessions = useAsync(() =>
    listStudentSessions(studentId, { from: lastWorkoutWindowStart(today), to: today }),
  );
  return useMemo(
    () => (sessions.data === undefined ? undefined : lastStartByWorkout(sessions.data)),
    [sessions.data],
  );
}
