'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { toErrorMessage } from '@/lib/error-message';
import type { Submission } from '@/lib/submission';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';
import { toast } from '@/stores/toast-store';
import { planChangeSchema, type PlanChangeInput } from '../schemas/plan-change-schema';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { changeSubscriptionPlan } from '../services/subscriptions-admin-service';
import { usePlanChangePreview, type PreviewState } from './use-plan-change-preview';

const CHANGE_FALLBACK_MESSAGE = 'Não foi possível alterar o plano. Tente novamente.';
const CHANGED_TITLE = 'Plano alterado';
const EMPTY_VALUES: PlanChangeInput = { planId: '' };

export type UsePlanChangeResult = {
  target: AdminSubscription | undefined;
  form: UseFormReturn<PlanChangeInput>;
  submission: Submission;
  preview: PreviewState;
  // Liga o select ao formulário e busca a prévia a cada plano escolhido.
  planField: ReturnType<UseFormReturn<PlanChangeInput>['register']>;
  request: (subscription: AdminSubscription) => void;
  close: () => void;
};

// Diálogo "Alterar plano": em falha continua aberto com o erro; `onChanged` recarrega a lista.
export function usePlanChange(onChanged: () => void): UsePlanChangeResult {
  const form = useForm<PlanChangeInput>({
    resolver: zodResolver(planChangeSchema),
    defaultValues: EMPTY_VALUES,
  });
  const [target, setTarget] = useState<AdminSubscription | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const isPending = form.formState.isSubmitting;
  const preview = usePlanChangePreview();

  const save = async ({ planId }: PlanChangeInput): Promise<void> => {
    if (target === undefined) return;
    setError(undefined);
    try {
      await changeSubscriptionPlan(target.id, planId);
      toast.success(CHANGED_TITLE, `${target.student.name} já está no plano novo.`);
      setTarget(undefined);
      onChanged();
    } catch (cause: unknown) {
      setError(toErrorMessage(cause, CHANGE_FALLBACK_MESSAGE));
    }
  };

  return {
    target,
    form,
    submission: { isPending, error, submit: useSingleFlightSubmit(form, save) },
    preview: preview.state,
    planField: form.register('planId', {
      onChange: (event: { target: { value: string } }) => {
        if (target !== undefined) preview.load(target.id, event.target.value);
      },
    }),
    request: (subscription) => {
      form.reset(EMPTY_VALUES);
      preview.clear();
      setError(undefined);
      setTarget(subscription);
    },
    close: () => {
      if (!isPending) setTarget(undefined);
    },
  };
}
