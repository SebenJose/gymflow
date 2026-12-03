'use client';

import { getAcademyToday } from '@/lib/academy-time';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Session } from '../schemas/session-schema';
import type { Completion, Workout } from '../schemas/workout-schema';
import { listMyCompletions } from '../services/completions-service';
import { getOpenSession } from '../services/sessions-service';
import { useAcademyToday } from './use-academy-today';
import { useMyWorkouts } from './use-my-workouts';

export type MyWorkoutsOverview = {
  today: string | null;
  workouts: UseAsyncResult<Workout[]>;
  // Todo o histórico até hoje: o cartão mostra a última vez que cada ficha foi feita.
  completions: UseAsyncResult<Completion[]>;
  // Se falhar, os cartões só deixam de marcar "Em andamento" pelo treino aberto.
  openSession: UseAsyncResult<Session | null>;
};

function loadCompletionHistory(): Promise<Completion[]> {
  return listMyCompletions({ to: getAcademyToday() });
}

export function useMyWorkoutsOverview(): MyWorkoutsOverview {
  return {
    today: useAcademyToday(),
    workouts: useMyWorkouts(),
    completions: useAsync(loadCompletionHistory),
    openSession: useAsync(getOpenSession),
  };
}
