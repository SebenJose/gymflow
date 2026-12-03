import type { GymClass } from '../schemas/class-schema';
import { toLocalDayKey } from './week';

export type ReservationStatus = 'past' | 'booked' | 'full' | 'open';

export type DaySchedule = { day: string; classes: GymClass[] };

/** Mantém a ordem da API (início crescente) e descarta dias sem aulas. */
export function groupClassesByDay(
  classes: readonly GymClass[],
  days: readonly string[],
): DaySchedule[] {
  return days
    .map((day) => ({
      day,
      classes: classes.filter((gymClass) => toLocalDayKey(gymClass.startsAt) === day),
    }))
    .filter((group) => group.classes.length > 0);
}

/** A API informa o prazo (`cancellableUntil`); o front só compara, sem repetir a regra. */
export function canCancelBooking(gymClass: GymClass, now: Date): boolean {
  return now <= new Date(gymClass.cancellableUntil);
}

/** Aula que já começou não tem ação, mesmo se o aluno estava inscrito. */
export function getReservationStatus(
  gymClass: GymClass,
  isBooked: boolean,
  now: Date,
): ReservationStatus {
  if (new Date(gymClass.startsAt) <= now) return 'past';
  if (isBooked) return 'booked';
  return gymClass.availableSpots <= 0 ? 'full' : 'open';
}
