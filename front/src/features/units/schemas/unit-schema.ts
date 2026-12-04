import { z } from 'zod';

// Espelha UnitResponseDto da API (GET /units, GET /users/:id/units).
export const unitSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string().nullable(),
  isActive: z.boolean(),
  isDefault: z.boolean(),
});

export type Unit = z.infer<typeof unitSchema>;
