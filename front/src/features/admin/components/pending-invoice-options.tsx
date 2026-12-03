import type { ReactElement } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { formatCents, formatDate } from '@/lib/format';
import type { PendingInvoice } from '../utils/pending-invoices';

type PendingInvoiceOptionsProps = {
  invoices: readonly PendingInvoice[];
  field: UseFormRegisterReturn<'invoiceId'>;
};

// Uma opção por mensalidade pendente; as vencidas aparecem em vermelho.
export function PendingInvoiceOptions({
  invoices,
  field,
}: PendingInvoiceOptionsProps): ReactElement {
  if (invoices.length === 0) {
    return <p className="text-sm text-muted">Este aluno não tem mensalidades pendentes.</p>;
  }
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-2 text-sm font-medium text-foreground">Mensalidade</legend>
      {invoices.map((invoice) => (
        <label
          key={invoice.id}
          className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-border px-3 py-2.5 has-checked:border-primary"
        >
          <input type="radio" value={invoice.id} {...field} className="accent-primary" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span
              className={`text-sm font-semibold ${invoice.isLate ? 'text-danger' : 'text-foreground'}`}
            >
              {`Vence ${formatDate(invoice.dueDate)}${invoice.isLate ? ' · vencida' : ''}`}
            </span>
            <span className="text-xs text-muted">{invoice.planName}</span>
          </span>
          <span className="text-sm text-foreground tabular-nums">
            {formatCents(invoice.amountCents)}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
