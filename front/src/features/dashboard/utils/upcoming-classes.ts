import type { Booking } from '@/features/classes';

/** Aulas que ainda não começaram, na ordem recebida (a API ordena por início). */
export function selectUpcomingClasses(
  bookings: readonly Booking[],
  now: Date,
  limit: number,
): Booking[] {
  return bookings.filter((booking) => new Date(booking.class.startsAt) > now).slice(0, limit);
}
