import type { Booking, GymClass } from '../schemas/class-schema';
import { toLocalDayKey } from './week';

// Aula que começa a partir daqui entra em "Tarde e noite" (o protótipo põe 12:15 nesse grupo).
const AFTERNOON_START_HOUR = 12;

export type DayPeriod = 'morning' | 'evening';
export type PeriodFilter = 'all' | DayPeriod;
export type AgendaTab = 'agenda' | 'bookings';

export const PERIOD_LABELS: Record<DayPeriod, string> = {
  morning: 'Manhã',
  evening: 'Tarde e noite',
};

export type AgendaFilter = {
  // '' = todas as modalidades.
  modality: string;
  period: PeriodFilter;
};

export const ALL_MODALITIES = '';
export const DEFAULT_AGENDA_FILTER: AgendaFilter = { modality: ALL_MODALITIES, period: 'all' };

export type PeriodGroup = { period: DayPeriod; classes: GymClass[] };

export function periodOf(gymClass: GymClass): DayPeriod {
  return new Date(gymClass.startsAt).getHours() < AFTERNOON_START_HOUR ? 'morning' : 'evening';
}

/** Modalidades (nomes das aulas) da janela carregada, sem repetição e em ordem alfabética. */
export function modalityOptions(classes: readonly GymClass[]): string[] {
  return [...new Set(classes.map(({ name }) => name))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

/** Aulas do dia escolhido que passam nos filtros, na ordem da API (início crescente). */
export function classesForDay(
  classes: readonly GymClass[],
  day: string,
  filter: AgendaFilter,
): GymClass[] {
  return classes.filter(
    (gymClass) =>
      toLocalDayKey(gymClass.startsAt) === day &&
      (filter.modality === ALL_MODALITIES || gymClass.name === filter.modality) &&
      (filter.period === 'all' || periodOf(gymClass) === filter.period),
  );
}

/** Manhã e depois Tarde e noite, sem grupos vazios. */
export function groupByPeriod(classes: readonly GymClass[]): PeriodGroup[] {
  const periods: readonly DayPeriod[] = ['morning', 'evening'];
  return periods
    .map((period) => ({
      period,
      classes: classes.filter((gymClass) => periodOf(gymClass) === period),
    }))
    .filter((group) => group.classes.length > 0);
}

/** Mudanças de reserva confirmadas pelo servidor e ainda não refletidas pela recarga (id → reservada). */
export type BookingChanges = ReadonlyMap<string, boolean>;

/**
 * Aulas reservadas que ainda não começaram, da mais próxima para a mais distante. As mudanças já
 * confirmadas valem antes da recarga, e a aula da janela carregada substitui a cópia da reserva
 * (ela traz as vagas atualizadas).
 */
export function upcomingBookedClasses(
  bookings: readonly Booking[],
  windowClasses: readonly GymClass[],
  changes: BookingChanges,
  now: Date,
): GymClass[] {
  const byId = new Map(bookings.map((booking) => [booking.class.id, booking.class]));
  for (const gymClass of windowClasses) {
    const isBooked = changes.get(gymClass.id) ?? byId.has(gymClass.id);
    if (isBooked) byId.set(gymClass.id, gymClass);
  }
  return [...byId.values()]
    .filter((gymClass) => changes.get(gymClass.id) !== false && new Date(gymClass.startsAt) > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export type DayGroup = { day: string; classes: GymClass[] };

/** Agrupa por dia (fuso do navegador), mantendo a ordem recebida. */
export function groupByDay(classes: readonly GymClass[]): DayGroup[] {
  const groups = new Map<string, GymClass[]>();
  for (const gymClass of classes) {
    const day = toLocalDayKey(gymClass.startsAt);
    groups.set(day, [...(groups.get(day) ?? []), gymClass]);
  }
  return [...groups].map(([day, dayClasses]) => ({ day, classes: dayClasses }));
}
