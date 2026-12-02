import type { ReactElement } from 'react';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { formatCents, formatDate } from '@/lib/format';
import type { UpcomingInvoice } from '../lib/overview-metrics';

type UpcomingInvoicesTableProps = {
  invoices: readonly UpcomingInvoice[];
};

function getSituationTone(invoice: UpcomingInvoice): BadgeTone {
  if (invoice.situation.isOverdue) return 'danger';
  return invoice.status === 'paid' ? 'success' : 'neutral';
}

export function UpcomingInvoicesTable({ invoices }: UpcomingInvoicesTableProps): ReactElement {
  return (
    <table className="w-full table-auto border-collapse">
      <caption className="sr-only">Mensalidades a receber nos próximos dias</caption>
      <thead className="bg-section">
        <tr>
          <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-muted sm:px-6">
            Aluno
          </th>
          <th
            scope="col"
            className="hidden px-6 py-3 text-left text-xs font-semibold text-muted md:table-cell"
          >
            Plano
          </th>
          <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-muted sm:px-6">
            Vencimento
          </th>
          <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-muted sm:px-6">
            Valor
          </th>
          <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-muted sm:px-6">
            Situação
          </th>
        </tr>
      </thead>
      <tbody>
        {invoices.map((invoice) => (
          <tr key={invoice.id} className="border-t border-border">
            <td className="px-4 py-3 text-sm break-words text-foreground sm:px-6">
              {invoice.studentName}
            </td>
            <td className="hidden px-6 py-3 text-sm text-foreground md:table-cell">
              {invoice.planName}
            </td>
            <td
              className={`px-4 py-3 text-sm whitespace-nowrap tabular-nums sm:px-6 ${invoice.situation.isOverdue ? 'text-danger' : 'text-foreground'}`}
            >
              {formatDate(invoice.dueDate)}
            </td>
            <td className="px-4 py-3 text-sm whitespace-nowrap text-foreground tabular-nums sm:px-6">
              {formatCents(invoice.amountCents)}
            </td>
            <td className="px-4 py-3 sm:px-6">
              <Badge tone={getSituationTone(invoice)} dot>
                {invoice.situation.label}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
