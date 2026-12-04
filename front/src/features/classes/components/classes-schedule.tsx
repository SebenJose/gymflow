'use client';

import type { ReactElement } from 'react';
import { useAcademyToday } from '@/features/workouts';
import { AgendaHeader } from './agenda-header';
import { ClassListSkeleton } from './class-list-skeleton';
import { ClassesAgenda } from './classes-agenda';

// Só abre a agenda com o dia da academia: antes disso (servidor e hidratação) mostra o skeleton,
// e a primeira busca já sai dos dias certos, sem usar o dia do navegador.
export function ClassesSchedule(): ReactElement {
  const academyToday = useAcademyToday();
  if (academyToday === null) {
    return (
      <div className="flex flex-col gap-7">
        <AgendaHeader />
        <ClassListSkeleton />
      </div>
    );
  }
  return <ClassesAgenda academyToday={academyToday} />;
}
