'use client';

import { useMySubscriptions, type UseMySubscriptionsResult } from '@/features/plans';
import {
  getOpenSession,
  listMyCompletions,
  useAcademyToday,
  useMyWorkouts,
  type Completion,
  type Session,
  type Workout,
} from '@/features/workouts';
import { listMyBookings, type Booking } from '@/features/classes';
import { getAcademyToday } from '@/lib/academy-time';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import { useSessionStore } from '@/stores/session-store';
import { monthStart } from '../utils/month-grid';
import { selectUpcomingClasses } from '../utils/upcoming-classes';

const UPCOMING_CLASSES_LIMIT = 3;

export type StudentHomeState = {
  today: string | null;
  firstName: string | undefined;
  workouts: UseAsyncResult<Workout[]>;
  monthCompletions: UseAsyncResult<Completion[]>;
  openSession: UseAsyncResult<Session | null>;
  subscription: UseMySubscriptionsResult;
  upcomingClasses: UseAsyncResult<Booking[]>;
};

// Do primeiro dia do mês até hoje: o mesmo intervalo serve ao calendário e ao treino de hoje.
async function loadMonthCompletions(): Promise<Completion[]> {
  const today = getAcademyToday();
  return listMyCompletions({ from: monthStart(today), to: today });
}

async function loadUpcomingClasses(): Promise<Booking[]> {
  const bookings = await listMyBookings({ from: getAcademyToday() });
  return selectUpcomingClasses(bookings, new Date(), UPCOMING_CLASSES_LIMIT);
}

// Cada bloco carrega por conta própria: falha ou atraso de um não segura os outros.
export function useStudentHome(): StudentHomeState {
  const today = useAcademyToday();
  const userName = useSessionStore((state) => state.user?.name);
  const workouts = useMyWorkouts();
  const monthCompletions = useAsync(loadMonthCompletions);
  const openSession = useAsync(getOpenSession);
  const subscription = useMySubscriptions();
  const upcomingClasses = useAsync(loadUpcomingClasses);

  return {
    today,
    firstName: userName?.split(' ').at(0),
    workouts,
    monthCompletions,
    openSession,
    subscription,
    upcomingClasses,
  };
}
