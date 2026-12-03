import { z } from 'zod';

export const invoiceSituationSchema = z.enum(['paid', 'pending', 'overdue']);

const upcomingInvoiceSchema = z.object({
  id: z.string(),
  subscriptionId: z.string(),
  studentName: z.string(),
  planName: z.string(),
  dueDate: z.string(),
  amountCents: z.number(),
  situation: invoiceSituationSchema,
});

// GET /reports/overview: os números da Visão geral, com o mês anterior para as tendências.
export const overviewSchema = z.object({
  month: z.string(),
  subscriptions: z.object({
    active: z.number(),
    open: z.number(),
    overdue: z.number(),
    newThisMonth: z.number(),
  }),
  revenue: z.object({ currentMonthCents: z.number(), previousMonthCents: z.number() }),
  occupancy: z.object({
    averagePercent: z.number().nullable(),
    modalities: z.array(z.object({ name: z.string(), percent: z.number() })),
    tip: z.string().nullable(),
  }),
  upcomingInvoices: z.array(upcomingInvoiceSchema),
});

export const unitOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  isActive: z.boolean(),
});

export type Overview = z.infer<typeof overviewSchema>;
export type UpcomingInvoice = z.infer<typeof upcomingInvoiceSchema>;
export type InvoiceSituation = z.infer<typeof invoiceSituationSchema>;
export type ModalityOccupancy = Overview['occupancy']['modalities'][number];
export type UnitOption = z.infer<typeof unitOptionSchema>;
