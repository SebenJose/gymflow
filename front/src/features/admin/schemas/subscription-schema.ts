import { z } from 'zod';
import { subscriptionSchema } from '@/features/plans';

// A listagem do admin traz o aluno além dos campos de matrícula (SubscriptionResponseDto).
const studentSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
});

export const adminSubscriptionSchema = subscriptionSchema.extend({
  student: studentSummarySchema,
});

export const adminSubscriptionListSchema = z.array(adminSubscriptionSchema);

export const adminInvoiceSchema = subscriptionSchema.shape.invoices.element;

export type AdminSubscription = z.infer<typeof adminSubscriptionSchema>;
export type AdminInvoice = z.infer<typeof adminInvoiceSchema>;
export type SubscriptionStatus = AdminSubscription['status'];

// 'all' não é uma situação da API: significa não enviar o filtro.
export type SubscriptionStatusFilter = 'all' | SubscriptionStatus;
