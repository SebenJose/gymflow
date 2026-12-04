import { z } from 'zod';

const personSchema = z.object({
  id: z.string(),
  name: z.string(),
});

// Resumo da unidade na aula (UnitSummary da API); separado de personSchema de propósito.
const unitSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const gymClassSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  instructor: personSchema.nullable(),
  unit: unitSummarySchema,
  // Sala ou espaço da unidade ("Sala 2", "Box"); opcional na API.
  room: z.string().nullable(),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime(),
  durationMinutes: z.number().int(),
  capacity: z.number().int(),
  bookedCount: z.number().int(),
  availableSpots: z.number().int(),
  cancellableUntil: z.iso.datetime(),
});

export const bookingSchema = z.object({
  id: z.string(),
  bookedAt: z.iso.datetime(),
  attended: z.boolean().nullable(),
  class: gymClassSchema,
});

export const rosterEntrySchema = z.object({
  id: z.string(),
  bookedAt: z.iso.datetime(),
  attended: z.boolean().nullable(),
  student: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
  }),
});

export type GymClass = z.infer<typeof gymClassSchema>;
export type Booking = z.infer<typeof bookingSchema>;
export type RosterEntry = z.infer<typeof rosterEntrySchema>;
