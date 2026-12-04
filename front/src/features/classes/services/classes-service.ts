import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  bookingSchema,
  gymClassSchema,
  type Booking,
  type GymClass,
} from '../schemas/class-schema';
import type { DateRange } from '../lib/week';

const CLASSES_PATH = '/classes';
const MY_BOOKINGS_PATH = '/bookings/me';

function classBookingsPath(classId: string): string {
  return `${CLASSES_PATH}/${encodeURIComponent(classId)}/bookings`;
}

// Sem `unitId`, lista as aulas de todas as unidades.
export function listClasses(range: DateRange, unitId?: string): Promise<GymClass[]> {
  return api.get(CLASSES_PATH, z.array(gymClassSchema), { ...range, unitId });
}

// `to` é opcional: sem ele a API lista as inscrições a partir de `from`.
export function listMyBookings(query: {
  from: string;
  to?: string | undefined;
}): Promise<Booking[]> {
  return api.get(MY_BOOKINGS_PATH, z.array(bookingSchema), query);
}

export function bookClass(classId: string): Promise<Booking> {
  return api.post(classBookingsPath(classId), bookingSchema);
}

export function cancelBooking(classId: string): Promise<void> {
  return api.delete(`${classBookingsPath(classId)}/me`);
}
