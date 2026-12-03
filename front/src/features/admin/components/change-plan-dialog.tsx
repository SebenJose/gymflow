import { CircleAlert, RefreshCw } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { formatCents } from '@/lib/format';
import type { PlanOption } from '../hooks/use-plan-options';
import type { UsePlanChangeResult } from '../hooks/use-plan-change';
import { PlanChangeSummary } from './plan-change-summary';

type ChangePlanDialogProps = {
  change: UsePlanChangeResult;
  plans: readonly PlanOption[];
};

const durationLabel = (months: number): string => (months === 1 ? '1 mês' : `${months} meses`);

// Só planos ativos, sem o atual: a API recusa os dois casos.
export function ChangePlanDialog({ change, plans }: ChangePlanDialogProps): ReactElement {
  const { target: subscription, form, submission, close: onClose } = change;
  const options = plans.filter(
    (plan) => plan.status === 'active' && plan.id !== subscription?.plan.id,
  );

  return (
    <Dialog
      open={subscription !== undefined}
      onClose={onClose}
      icon={RefreshCw}
      title="Alterar plano"
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submission.isPending}
            onClick={onClose}
          >
            Voltar
          </Button>
          <Button className="flex-1" isLoading={submission.isPending} onClick={submission.submit}>
            Alterar plano
          </Button>
        </>
      }
    >
      <p>
        {`${subscription?.student.name ?? ''} passa para o plano novo hoje e mantém o dia de vencimento. A diferença proporcional aos dias que faltam do mês é cobrada na próxima mensalidade; as já vencidas continuam em aberto.`}
      </p>
      <form onSubmit={submission.submit} noValidate>
        <Field label="Novo plano" error={form.formState.errors.planId?.message}>
          {(controlProps) => (
            <Select {...controlProps} {...change.planField}>
              <option value="">Escolha um plano</option>
              {options.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {`${plan.name} · ${formatCents(plan.monthlyPriceCents)}/mês · ${durationLabel(plan.durationMonths)}`}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </form>
      <PlanChangeSummary state={change.preview} />
      {submission.error ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {submission.error}
        </p>
      ) : null}
    </Dialog>
  );
}
