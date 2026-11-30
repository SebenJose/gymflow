'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Completion } from '../schemas/workout-schema';
import { listMyCompletions } from '../services/completions-service';
import { getAcademyToday } from '../utils/academy-date';

// "Hoje" é o dia da academia: a mesma data que a API grava em completedOn.
export function useTodayCompletions(): UseAsyncResult<Completion[]> {
  return useAsync(() => {
    const today = getAcademyToday();
    return listMyCompletions({ from: today, to: today });
  });
}
