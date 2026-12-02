import { z } from 'zod';

// Só os campos que a visão geral usa para a ocupação; a API devolve mais dados, que são ignorados.
export const overviewClassSchema = z.object({
  id: z.string(),
  name: z.string(),
  capacity: z.number().int(),
  bookedCount: z.number().int(),
});

export const overviewClassListSchema = z.array(overviewClassSchema);

export type OverviewClass = z.infer<typeof overviewClassSchema>;
