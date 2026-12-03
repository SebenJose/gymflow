import { z } from 'zod';

export const paymentSchema = z.object({
  invoiceId: z.string().min(1, 'Escolha a mensalidade'),
});

export type PaymentInput = z.infer<typeof paymentSchema>;
