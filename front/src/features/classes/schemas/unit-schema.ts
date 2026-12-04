import { z } from 'zod';

// Recorte de `Unit` da API: só o que o filtro e o select de unidade precisam.
export const unitOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export type UnitOption = z.infer<typeof unitOptionSchema>;
