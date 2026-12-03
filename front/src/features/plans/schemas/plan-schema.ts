import { z } from 'zod';

// Só `active` aparece para contratação; `draft` ainda não foi publicado e `inactive` saiu de venda.
export const planStatusSchema = z.enum(['draft', 'active', 'inactive']);

// Valores espelham as respostas da API (PlanResponseDto, SubscriptionResponseDto, InvoiceResponseDto).
export const planSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  monthlyPriceCents: z.number(),
  durationMonths: z.number(),
  status: planStatusSchema,
  benefits: z.array(z.string()),
  // "Mais popular": no máximo um plano, escolhido pelo admin.
  isFeatured: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

// Matrículas ativas por plano (GET /plans/subscriber-counts); plano sem nenhuma não aparece.
export const planSubscribersSchema = z.object({
  planId: z.string(),
  activeSubscribers: z.number(),
});

const subscriptionStatusSchema = z.enum(['active', 'suspended', 'cancelled']);

const invoiceStatusSchema = z.enum(['pending', 'paid', 'cancelled']);

const invoiceSchema = z.object({
  id: z.string(),
  subscriptionId: z.string(),
  dueDate: z.string(),
  amountCents: z.number(),
  status: invoiceStatusSchema,
  paidAt: z.string().nullable(),
});

export const subscriptionSchema = z.object({
  id: z.string(),
  status: subscriptionStatusSchema,
  startDate: z.string(),
  endDate: z.string(),
  monthlyPriceCents: z.number(),
  plan: planSchema.pick({ id: true, name: true, durationMonths: true }),
  invoices: z.array(invoiceSchema),
  createdAt: z.string(),
  // Cancelada pelo próprio aluno: último dia de acesso (véspera do vencimento que não é cobrado).
  accessUntil: z.string().nullable(),
});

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

export type Plan = z.infer<typeof planSchema>;
export type PlanStatus = z.infer<typeof planStatusSchema>;
export type PlanSubscribers = z.infer<typeof planSubscribersSchema>;
export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;
export type Subscription = z.infer<typeof subscriptionSchema>;
export type PlanChangePreview = z.infer<typeof planChangePreviewSchema>;
