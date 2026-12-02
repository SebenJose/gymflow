import { ArrowUpRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { formatCents } from '@/lib/format';
import type { Plan } from '../schemas/plan-schema';
import { SummaryItem } from './summary-item';

type SubscribeDialogProps = {
  open: boolean;
  plan: Plan | undefined;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

const FALLBACK_TITLE = 'Confirmar contratação';

function invoicesNote(durationMonths: number): string {
  return durationMonths === 1
    ? 'Será gerada 1 mensalidade, com vencimento hoje.'
    : `Serão geradas ${durationMonths} mensalidades, a primeira com vencimento hoje.`;
}

export function SubscribeDialog({
  open,
  plan,
  isSubmitting,
  onClose,
  onConfirm,
}: SubscribeDialogProps): ReactElement {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      icon={ArrowUpRight}
      title={plan ? `Contratar o plano ${plan.name}?` : FALLBACK_TITLE}
      footer={
        <>
          <Button variant="secondary" className="flex-1" disabled={isSubmitting} onClick={onClose}>
            Voltar
          </Button>
          <Button className="flex-1" isLoading={isSubmitting} onClick={onConfirm}>
            Confirmar contratação
          </Button>
        </>
      }
    >
      {plan ? (
        <>
          <p>{invoicesNote(plan.durationMonths)}</p>
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-section p-4">
            <SummaryItem label="Plano">{plan.name}</SummaryItem>
            <SummaryItem label="Valor mensal">{`${formatCents(plan.monthlyPriceCents)}/mês`}</SummaryItem>
            <SummaryItem label="Valor total do contrato">
              {formatCents(plan.monthlyPriceCents * plan.durationMonths)}
            </SummaryItem>
          </div>
        </>
      ) : null}
    </Dialog>
  );
}
