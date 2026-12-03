import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCents, formatDate } from '@/lib/format';
import type { ChangePreviewState } from '../hooks/use-plan-change';
import { signedAmount } from '../utils/plan-change';

type PlanChangeSummaryProps = {
  state: ChangePreviewState;
};

// Resumo da confirmação em linhas, como no protótipo: rótulo à esquerda, valor à direita.
export function PlanChangeSummary({ state }: PlanChangeSummaryProps): ReactElement {
  if (state.status === 'loading') return <Skeleton className="h-28 w-full" />;
  if (state.status === 'error') {
    return (
      <p role="alert" className="text-sm text-danger">
        Não foi possível calcular a diferença. Feche e tente de novo.
      </p>
    );
  }
  const { currentPlan, newPlan, nextDueDate, prorationCents, firstInvoiceCents } = state.preview;
  const rows = [
    {
      label: 'Plano atual',
      value: `${currentPlan.name} · ${formatCents(currentPlan.monthlyPriceCents)}`,
    },
    { label: 'Novo plano', value: `${newPlan.name} · ${formatCents(newPlan.monthlyPriceCents)}` },
    {
      label: 'Diferença neste mês',
      value: signedAmount(prorationCents, formatCents),
      isHighlight: true,
    },
    {
      label: `Próxima mensalidade (${formatDate(nextDueDate)})`,
      value: formatCents(firstInvoiceCents),
    },
  ];

  return (
    <dl className="flex flex-col gap-3 rounded-xl bg-background p-4 text-sm">
      {rows.map(({ label, value, isHighlight }) => (
        <div key={label} className="flex items-center justify-between gap-3">
          <dt className="text-muted">{label}</dt>
          <dd
            className={`text-right tabular-nums ${isHighlight === true ? 'font-semibold text-primary' : 'text-foreground'}`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
