import { useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import { groupClassesByDay, type DaySchedule } from '../lib/schedule';
import { addDays, formatWeekLabel, startOfWeek, weekDays, weekFetchRange } from '../lib/week';
import { listClasses, listMyBookings } from '../services/classes-service';
import type { GymClass } from '../schemas/class-schema';

const WEEK_LENGTH_DAYS = 7;

export type WeekSchedule = {
  days: DaySchedule[];
  bookedClassIds: ReadonlySet<string>;
};

type WeekData = {
  weekStart: string;
  classes: GymClass[];
  bookedClassIds: ReadonlySet<string>;
};

export type UseClassesResult = {
  weekLabel: string;
  // undefined enquanto a semana exibida não foi carregada.
  schedule: WeekSchedule | undefined;
  error: ApiError | undefined;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  reload: () => void;
};

async function loadWeek(weekStart: string): Promise<WeekData> {
  const range = weekFetchRange(weekStart);
  const [classes, bookings] = await Promise.all([listClasses(range), listMyBookings(range)]);
  return {
    weekStart,
    classes,
    bookedClassIds: new Set(bookings.map((booking) => booking.class.id)),
  };
}

// Carrega a semana exibida. Trocar de semana chama reload() no mesmo handler do setState,
// e os dados guardados só valem se forem da semana atual (não mostra a semana anterior).
// academyToday é o dia da academia: o chamador só monta este hook quando ele já é conhecido,
// para a primeira busca sair da semana certa.
export function useClasses(academyToday: string): UseClassesResult {
  const [weekStart, setWeekStart] = useState<string>(() => startOfWeek(academyToday));
  const { data, error, reload } = useAsync(() => loadWeek(weekStart));

  const loaded = data?.weekStart === weekStart ? data : undefined;
  const schedule: WeekSchedule | undefined =
    loaded === undefined
      ? undefined
      : {
          days: groupClassesByDay(loaded.classes, weekDays(weekStart)),
          bookedClassIds: loaded.bookedClassIds,
        };

  const changeWeek = (days: number): void => {
    setWeekStart(addDays(weekStart, days));
    reload();
  };

  return {
    weekLabel: formatWeekLabel(weekStart),
    schedule,
    error,
    goToPreviousWeek: () => changeWeek(-WEEK_LENGTH_DAYS),
    goToNextWeek: () => changeWeek(WEEK_LENGTH_DAYS),
    reload,
  };
}
