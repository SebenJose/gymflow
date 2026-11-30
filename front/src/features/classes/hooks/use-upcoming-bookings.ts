'use client';

import { todayIso } from '@/lib/format';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Booking } from '../schemas/class-schema';
import { addDays } from '../lib/week';
import { listMyBookings } from '../services/classes-service';

const UPCOMING_WINDOW_DAYS = 14;

async function loadUpcomingBookings(): Promise<Booking[]> {
  const today = todayIso();
  const bookings = await listMyBookings({
    from: today,
    to: addDays(today, UPCOMING_WINDOW_DAYS),
  });
  const now = new Date();
  return bookings.filter((booking) => new Date(booking.class.startsAt) > now);
}

/** Próximas aulas em que o aluno está inscrito, para outras telas (ex.: início). */
export function useUpcomingBookings(): UseAsyncResult<Booking[]> {
  return useAsync(loadUpcomingBookings);
}
