import { addDays } from '../../common/dates/add-days.js';
import type { NotificationMessage } from './entities/notification.entity.js';
import { formatBrl, formatDay } from './notification-format.js';
import { NotificationType } from './notification-type.js';

/** Mensalidade que vence até daqui a tantos dias (hoje incluído) gera o lembrete. */
export const DUE_SOON_DAYS = 3;
const STUDENT_PLANS_LINK = '/planos';

export type ReminderInvoice = { id: string; dueDate: string; amountCents: number };

export function dueSoonUntil(today: string): string {
  return addDays(today, DUE_SOON_DAYS);
}

/**
 * Lembretes das mensalidades pendentes: "vence em breve" até 3 dias antes e "em atraso" depois do
 * vencimento. A chave por mensalidade e tipo faz cada lembrete aparecer uma vez só.
 */
export function invoiceReminders(
  invoices: readonly ReminderInvoice[],
  today: string,
): NotificationMessage[] {
  const until = dueSoonUntil(today);
  return invoices.flatMap((invoice): NotificationMessage[] => {
    const amount = formatBrl(invoice.amountCents);
    if (invoice.dueDate < today) {
      return [
        {
          type: NotificationType.InvoiceLate,
          title: 'Mensalidade em atraso',
          body: `A mensalidade de ${amount} venceu em ${formatDay(invoice.dueDate)}. Regularize na recepção.`,
          link: STUDENT_PLANS_LINK,
          dedupeKey: `invoice-late:${invoice.id}`,
        },
      ];
    }
    if (invoice.dueDate > until) return [];
    const when =
      invoice.dueDate === today ? 'vence hoje' : `vence em ${formatDay(invoice.dueDate)}`;
    return [
      {
        type: NotificationType.InvoiceDueSoon,
        title: 'Mensalidade perto do vencimento',
        body: `A mensalidade de ${amount} ${when}.`,
        link: STUDENT_PLANS_LINK,
        dedupeKey: `invoice-due-soon:${invoice.id}`,
      },
    ];
  });
}
