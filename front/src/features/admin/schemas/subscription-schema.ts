import { z } from 'zod';
import { subscriptionSchema } from '@/features/plans';

// Situação derivada das mensalidades pela API (subscription-situation.ts): pendente vence há até
// 30 dias; inadimplente, há mais.
export const subscriptionSituationSchema = z.enum([
  'active',
  'pending',
  'overdue',
  'suspended',
  'cancelled',
]);

// A listagem do admin traz aluno (com CPF), unidade e situação além dos campos de matrícula.
const studentSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  cpf: z.string().nullable(),
});

export const adminSubscriptionSchema = subscriptionSchema.extend({
  student: studentSummarySchema,
  unit: z.object({ id: z.string(), name: z.string() }),
  situation: subscriptionSituationSchema,
});

export const adminSubscriptionListSchema = z.array(adminSubscriptionSchema);

export const subscriptionPageSchema = z.object({
  items: adminSubscriptionListSchema,
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

export const subscriptionSummarySchema = z.object({
  active: z.number(),
  pending: z.number(),
  overdue: z.number(),
  cancelledRecently: z.number(),
});

// PATCH de situação e troca de plano devolvem a matrícula sem a situação derivada.
export const changedSubscriptionSchema = adminSubscriptionSchema.omit({ situation: true });

export const adminInvoiceSchema = subscriptionSchema.shape.invoices.element;

export type AdminSubscription = z.infer<typeof adminSubscriptionSchema>;
export type AdminInvoice = z.infer<typeof adminInvoiceSchema>;
export type SubscriptionStatus = AdminSubscription['status'];
export type SubscriptionSituation = z.infer<typeof subscriptionSituationSchema>;
export type SubscriptionPage = z.infer<typeof subscriptionPageSchema>;
export type SubscriptionSummary = z.infer<typeof subscriptionSummarySchema>;

// 'all' não é uma situação da API: significa não enviar o filtro.
export type SituationFilter = 'all' | SubscriptionSituation;

export type SubscriptionQuery = {
  search: string;
  situation: SituationFilter;
  // undefined: todos os planos.
  planId: string | undefined;
};
