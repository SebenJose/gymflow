import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { formatCents, formatDate } from '@/lib/format';
import type { AdminInvoice } from '../schemas/subscription-schema';
import { payActionKey } from '../utils/action-keys';
import { getInvoiceView } from '../utils/subscription-status';

type InvoiceListProps = {
  invoices: readonly AdminInvoice[];
  today: string;
  pendingAction: string | undefined;
  isBusy: boolean;
  onPay: (invoiceId: string) => Promise<boolean>;
};

export function InvoiceList({
  invoices,
  today,
  pendingAction,
  isBusy,
  onPay,
}: InvoiceListProps): ReactElement {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-foreground">Mensalidades</h3>
      {invoices.length === 0 ? (
        <p className="text-sm text-muted">Nenhuma mensalidade gerada.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {invoices.map((invoice) => {
            const view = getInvoiceView(invoice, today);
            const payKey = payActionKey(invoice.id);
            const isPaying = pendingAction === payKey;
            return (
              <li
                key={invoice.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm text-foreground">
                    {`Vence em ${formatDate(invoice.dueDate)}`}
                  </span>
                  <span className="text-sm text-muted tabular-nums">
                    {formatCents(invoice.amountCents)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`text-sm font-medium ${view.isOverdue ? 'text-danger' : 'text-muted'}`}
                  >
                    {view.label}
                  </span>
                  {invoice.status === 'pending' ? (
                    <Button
                      variant="secondary"
                      isLoading={isPaying}
                      disabled={isBusy && !isPaying}
                      onClick={() => void onPay(invoice.id)}
                    >
                      Marcar como paga
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
