import { ArrowUpRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { LinkButton } from '@/components/ui/link-button';
import { formatCents } from '@/lib/format';
import type { Plan } from '../schemas/plan-schema';
import { SummaryItem } from './summary-item';

type SubscribeDialogProps = {
  open: boolean;
  // Sem CPF a API recusa a contratação: o diálogo manda o aluno ao Perfil (o CPF é pedido lá).
  needsCpf: boolean;
  plan: Plan | undefined;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

const FALLBACK_TITLE = 'Confirmar contratação';
const PROFILE_PATH = '/perfil';

function invoicesNote(durationMonths: number): string {
  return durationMonths === 1
    ? 'Será gerada 1 mensalidade, com vencimento hoje.'
    : `Serão geradas ${durationMonths} mensalidades, a primeira com vencimento hoje.`;
}

export function SubscribeDialog({
  open,
  needsCpf,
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
          {needsCpf ? (
            <LinkButton href={PROFILE_PATH} variant="primary" className="flex-1">
              Ir para o Perfil
            </LinkButton>
          ) : (
            <Button className="flex-1" isLoading={isSubmitting} onClick={onConfirm}>
              Confirmar contratação
            </Button>
          )}
        </>
      }
    >
      {needsCpf ? (
        <p>Para contratar um plano, cadastre seu CPF em Perfil › Dados pessoais.</p>
      ) : null}
      {plan ? (
        <>
          {needsCpf ? null : <p>{invoicesNote(plan.durationMonths)}</p>}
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
