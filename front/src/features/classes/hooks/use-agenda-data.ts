import { useEffect, useRef, useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import { toast } from '@/stores/toast-store';
import type { BookingChanges } from '../lib/agenda';
import { weekDays, weekFetchRange } from '../lib/week';
import type { Booking, GymClass } from '../schemas/class-schema';
import { listClasses, listMyBookings } from '../services/classes-service';

const REFRESH_FAILED_TITLE = 'Reserva feita, mas não foi possível atualizar a agenda';

type AgendaData = {
  classes: GymClass[];
  // Reservas a partir do início da janela, sem fim: "Minhas reservas" mostra também as seguintes.
  bookings: Booking[];
};

type BookingOverlay = {
  // Dados sobre os quais as mudanças foram feitas: quando a recarga chega, o novo objeto as descarta.
  base: AgendaData | undefined;
  changes: BookingChanges;
};

const NO_CHANGES: BookingChanges = new Map();

export type AgendaClasses = {
  classes: GymClass[];
  bookings: Booking[];
  bookedClassIds: ReadonlySet<string>;
  changes: BookingChanges;
};

export type UseAgendaDataResult = {
  // Os 7 dias da faixa, a partir de hoje.
  days: string[];
  // undefined enquanto carrega.
  data: AgendaClasses | undefined;
  error: ApiError | undefined;
  reload: () => void;
  applyBookingChange: (classId: string, booked: boolean) => void;
};

async function loadAgenda(firstDay: string): Promise<AgendaData> {
  const range = weekFetchRange(firstDay);
  const [classes, bookings] = await Promise.all([
    listClasses(range),
    listMyBookings({ from: range.from }),
  ]);
  return { classes, bookings };
}

// Aplica a reserva/cancelamento sobre a janela: a aula ganha ou perde o aluno e a vaga muda ±1.
function withBookingChanges(loaded: AgendaData, changes: BookingChanges): AgendaClasses {
  const loadedIds = new Set(loaded.bookings.map((booking) => booking.class.id));
  const bookedClassIds = new Set(loadedIds);
  const classes = loaded.classes.map((gymClass): GymClass => {
    const wasBooked = loadedIds.has(gymClass.id);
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
  return { classes, bookings: loaded.bookings, bookedClassIds, changes };
}

// Carrega as aulas dos 7 dias a partir de hoje e as reservas do aluno. `academyToday` é o dia da
// academia: o chamador só monta este hook quando ele já é conhecido.
export function useAgendaData(academyToday: string): UseAgendaDataResult {
  const { data, error, reload: reloadData } = useAsync(() => loadAgenda(academyToday));
  const [overlay, setOverlay] = useState<BookingOverlay>({ base: undefined, changes: NO_CHANGES });
  // Só a recarga que veio de uma reserva avisa quando falha; a nova tentativa não.
  const isBookingRefresh = useRef(false);

  useEffect(() => {
    if (error !== undefined && isBookingRefresh.current) {
      isBookingRefresh.current = false;
      toast.error(REFRESH_FAILED_TITLE);
    }
  }, [error]);

  const reload = (): void => {
    isBookingRefresh.current = false;
    reloadData();
  };

  const applyBookingChange = (classId: string, booked: boolean): void => {
    const previous = overlay.base === data ? overlay.changes : NO_CHANGES;
    setOverlay({ base: data, changes: new Map(previous).set(classId, booked) });
    isBookingRefresh.current = true;
    reloadData();
  };

  const changes = overlay.base === data ? overlay.changes : NO_CHANGES;
  return {
    days: weekDays(academyToday),
    data: data === undefined ? undefined : withBookingChanges(data, changes),
    error,
    reload,
    applyBookingChange,
  };
}
