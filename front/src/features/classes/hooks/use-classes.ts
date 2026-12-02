import { useEffect, useRef, useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import { toast } from '@/stores/toast-store';
import { groupClassesByDay, type DaySchedule } from '../lib/schedule';
import { addDays, formatWeekLabel, startOfWeek, weekDays, weekFetchRange } from '../lib/week';
import type { GymClass } from '../schemas/class-schema';
import { listClasses, listMyBookings } from '../services/classes-service';

const WEEK_LENGTH_DAYS = 7;
const REFRESH_FAILED_TITLE = 'Reserva feita, mas não foi possível atualizar a agenda';

export type WeekSchedule = {
  days: DaySchedule[];
  bookedClassIds: ReadonlySet<string>;
};

type WeekData = {
  weekStart: string;
  classes: GymClass[];
  bookedClassIds: ReadonlySet<string>;
};

// Mudanças de reserva confirmadas pelo servidor, ainda não refletidas pela recarga da semana.
type BookingChanges = ReadonlyMap<string, boolean>;

type BookingOverlay = {
  // Dados sobre os quais as mudanças foram feitas: quando a recarga chega, o novo objeto as descarta.
  base: WeekData | undefined;
  changes: BookingChanges;
};

const NO_CHANGES: BookingChanges = new Map();

export type UseClassesResult = {
  weekLabel: string;
  // undefined enquanto a semana exibida não foi carregada.
  schedule: WeekSchedule | undefined;
  error: ApiError | undefined;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  reload: () => void;
  applyBookingChange: (classId: string, booked: boolean) => void;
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

// Aplica a reserva/cancelamento sobre a semana: a aula ganha ou perde o aluno e a vaga muda ±1.
function withBookingChanges(loaded: WeekData, changes: BookingChanges): WeekData {
  if (changes.size === 0) return loaded;
  const bookedClassIds = new Set(loaded.bookedClassIds);
  const classes = loaded.classes.map((gymClass): GymClass => {
    const wasBooked = loaded.bookedClassIds.has(gymClass.id);
    const isBooked = changes.get(gymClass.id) ?? wasBooked;
    if (isBooked === wasBooked) return gymClass;
    if (isBooked) bookedClassIds.add(gymClass.id);
    else bookedClassIds.delete(gymClass.id);
    const delta = isBooked ? 1 : -1;
    return {
      ...gymClass,
      bookedCount: gymClass.bookedCount + delta,
      availableSpots: gymClass.availableSpots - delta,
    };
  });
  return { ...loaded, classes, bookedClassIds };
}

// Carrega a semana exibida. Trocar de semana chama reload() no mesmo handler do setState,
// e os dados guardados só valem se forem da semana atual (não mostra a semana anterior).
// academyToday é o dia da academia: o chamador só monta este hook quando ele já é conhecido,
// para a primeira busca sair da semana certa.
export function useClasses(academyToday: string): UseClassesResult {
  const [weekStart, setWeekStart] = useState<string>(() => startOfWeek(academyToday));
  const { data, error, reload: reloadWeek } = useAsync(() => loadWeek(weekStart));
  const [overlay, setOverlay] = useState<BookingOverlay>({ base: undefined, changes: NO_CHANGES });
  // Só a recarga que veio de uma reserva avisa quando falha; as outras (semana, nova tentativa) não.
  const isBookingRefresh = useRef(false);

  useEffect(() => {
    if (error !== undefined && isBookingRefresh.current) {
      isBookingRefresh.current = false;
      toast.error(REFRESH_FAILED_TITLE);
    }
  }, [error]);

  const reload = (): void => {
    isBookingRefresh.current = false;
    reloadWeek();
  };

  const applyBookingChange = (classId: string, booked: boolean): void => {
    const previous = overlay.base === data ? overlay.changes : NO_CHANGES;
    setOverlay({ base: data, changes: new Map(previous).set(classId, booked) });
    isBookingRefresh.current = true;
    reloadWeek();
  };

  const loaded =
    data?.weekStart === weekStart
      ? withBookingChanges(data, overlay.base === data ? overlay.changes : NO_CHANGES)
      : undefined;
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
    applyBookingChange,
  };
}
