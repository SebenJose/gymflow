'use client';

import type { ReactElement } from 'react';
import { useAcademyToday } from '@/features/workouts';
import { ClassListSkeleton } from './class-list-skeleton';
import { WeekSchedule } from './week-schedule';

// Só abre a agenda com o dia da academia: antes disso (servidor e hidratação) mostra o skeleton,
// e a primeira busca já sai da semana certa, sem buscar a semana do navegador.
export function ClassesSchedule(): ReactElement {
  const academyToday = useAcademyToday();
  if (academyToday === null) {
    return <ClassListSkeleton />;
  }
  return <WeekSchedule academyToday={academyToday} />;
}
