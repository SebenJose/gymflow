import type { GymClass } from '../schemas/class-schema';

export type ReservationStatus = 'past' | 'booked' | 'full' | 'open';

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
