import { invoiceReminders } from './invoice-reminders.js';
import { NotificationType } from './notification-type.js';

const invoice = (dueDate: string): { id: string; dueDate: string; amountCents: number } => ({
  id: dueDate,
  dueDate,
  amountCents: 14990,
});

describe('invoiceReminders', () => {
  const today = '2026-12-03';

  it('avisa a mensalidade em atraso e as que vencem em até 3 dias', () => {
    const reminders = invoiceReminders(
      [invoice('2026-11-20'), invoice('2026-12-03'), invoice('2026-12-06'), invoice('2026-12-07')],
      today,
    );

    expect(reminders.map(({ type, body, dedupeKey }) => ({ type, body, dedupeKey }))).toEqual([
      {
        type: NotificationType.InvoiceLate,
        body: 'A mensalidade de R$ 149,90 venceu em 20/11/2026. Regularize na recepção.',
        dedupeKey: 'invoice-late:2026-11-20',
      },
      {
        type: NotificationType.InvoiceDueSoon,
        body: 'A mensalidade de R$ 149,90 vence hoje.',
        dedupeKey: 'invoice-due-soon:2026-12-03',
      },
      {
        type: NotificationType.InvoiceDueSoon,
        body: 'A mensalidade de R$ 149,90 vence em 06/12/2026.',
        dedupeKey: 'invoice-due-soon:2026-12-06',
      },
    ]);
  });
});
