import { z } from 'zod';
import { bookingSchema, type Booking } from '@/features/classes';
import { api } from '@/lib/api-client';

const MY_BOOKINGS_PATH = '/bookings/me';

// Só `from`: a API lista as inscrições a partir desse dia; quem chama filtra as que já começaram.
export function listBookingsFrom(from: string): Promise<Booking[]> {
  return api.get(MY_BOOKINGS_PATH, z.array(bookingSchema), { from });
}
