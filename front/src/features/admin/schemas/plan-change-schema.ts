import { z } from 'zod';

export const planChangeSchema = z.object({
  planId: z.string().min(1, 'Escolha o novo plano'),
});

export type PlanChangeInput = z.infer<typeof planChangeSchema>;
