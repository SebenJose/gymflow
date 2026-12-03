'use client';

import { useMySubscriptions, type UseMySubscriptionsResult } from '@/features/plans';
import { useProfile } from '@/features/profile';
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
import { monthStart, weekStart } from '../utils/month-grid';
import { pickTodayWorkout, type TodayWorkout } from '../utils/today-workout';
import { selectUpcomingClasses } from '../utils/upcoming-classes';
import { countTrainedDaysThisWeek } from '../utils/week-summary';

const UPCOMING_CLASSES_LIMIT = 3;

export type StudentHomeState = {
  today: string | null;
  firstName: string | undefined;
  workouts: UseAsyncResult<Workout[]>;
  // Desde o início do mês ou da semana, o que vier antes: serve ao calendário e à contagem da semana.
  monthCompletions: UseAsyncResult<Completion[]>;
  // Meta mensal de treinos; se o perfil falhar, o Início só deixa de mostrar a meta.
  monthlyGoal: number | null | undefined;
  openSession: UseAsyncResult<Session | null>;
  subscription: UseMySubscriptionsResult;
  upcomingClasses: UseAsyncResult<Booking[]>;
  // Derivados: undefined enquanto as fontes carregam.
  todayWorkout: TodayWorkout | undefined;
  weeklyTrainedDays: number | undefined;
};

// Do início do mês (ou da semana, se ela começou no mês anterior) até hoje.
async function loadMonthCompletions(): Promise<Completion[]> {
  const today = getAcademyToday();
  const from = [monthStart(today), weekStart(today)].sort().at(0) ?? monthStart(today);
  return listMyCompletions({ from, to: today });
}

async function loadUpcomingClasses(): Promise<Booking[]> {
  const bookings = await listMyBookings({ from: getAcademyToday() });
  return selectUpcomingClasses(bookings, new Date(), UPCOMING_CLASSES_LIMIT);
}

function selectTodayWorkout(
  today: string | null,
  workouts: readonly Workout[] | undefined,
  completions: readonly Completion[] | undefined,
  openSession: Session | null | undefined,
): TodayWorkout | undefined {
  if (today === null || workouts === undefined || completions === undefined) return undefined;
  const todayCompletions = completions.filter((completion) => completion.completedOn === today);
  return pickTodayWorkout(workouts, todayCompletions, openSession?.workoutId ?? null);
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
  const profile = useProfile();

  return {
    today,
    firstName: userName?.split(' ').at(0),
    workouts,
    monthCompletions,
    monthlyGoal: profile.data?.monthlyWorkoutGoal,
    openSession,
    subscription,
    upcomingClasses,
    todayWorkout: openSession.isLoading
      ? undefined
      : selectTodayWorkout(today, workouts.data, monthCompletions.data, openSession.data),
    weeklyTrainedDays:
      today === null || monthCompletions.data === undefined
        ? undefined
        : countTrainedDaysThisWeek(monthCompletions.data, today),
  };
}
