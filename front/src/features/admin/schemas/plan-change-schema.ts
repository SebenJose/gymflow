import { z } from 'zod';

export const planChangeSchema = z.object({
  planId: z.string().min(1, 'Escolha o novo plano'),
});

export type PlanChangeInput = z.infer<typeof planChangeSchema>;

const planPriceSchema = z.object({
  id: z.string(),
  name: z.string(),
  monthlyPriceCents: z.number(),
});

// Prévia da troca (GET /subscriptions/:id/plan-change-preview): a mesma conta que a troca grava.
export const planChangePreviewSchema = z.object({
  currentPlan: planPriceSchema,
  newPlan: planPriceSchema,
  nextDueDate: z.string(),
  prorationCents: z.number(),
  firstInvoiceCents: z.number(),
});

export type PlanChangePreview = z.infer<typeof planChangePreviewSchema>;
