import { CircleAlert, RefreshCw } from 'lucide-react';
import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { formatCents } from '@/lib/format';
import type { Submission } from '@/lib/submission';
import type { PlanOption } from '../hooks/use-plan-options';
import type { PlanChangeInput } from '../schemas/plan-change-schema';
import type { AdminSubscription } from '../schemas/subscription-schema';

type ChangePlanDialogProps = {
  subscription: AdminSubscription | undefined;
  plans: readonly PlanOption[];
  form: UseFormReturn<PlanChangeInput>;
  submission: Submission;
  onClose: () => void;
};

const durationLabel = (months: number): string => (months === 1 ? '1 mês' : `${months} meses`);

// Só planos ativos, sem o atual: a API recusa os dois casos.
export function ChangePlanDialog({
  subscription,
  plans,
  form,
  submission,
  onClose,
}: ChangePlanDialogProps): ReactElement {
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
        {`${subscription?.student.name ?? ''} está no plano ${subscription?.plan.name ?? ''}. A matrícula atual é encerrada hoje e uma nova começa no plano escolhido. Mensalidades já vencidas continuam em aberto.`}
      </p>
      <form onSubmit={submission.submit} noValidate>
        <Field label="Novo plano" error={form.formState.errors.planId?.message}>
          {(controlProps) => (
            <Select {...controlProps} {...form.register('planId')}>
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
      {submission.error ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {submission.error}
        </p>
      ) : null}
    </Dialog>
  );
}
