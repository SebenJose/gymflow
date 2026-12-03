'use client';

import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import type { Plan, PlanChangePreview, Subscription } from '../schemas/plan-schema';
import { changePlan, previewPlanChange } from '../services/plans-service';

const UNEXPECTED_ERROR_MESSAGE = 'Não foi possível mudar de plano. Tente novamente.';
const ERROR_TITLE = 'Não foi possível mudar de plano';

export type ChangePreviewState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; preview: PlanChangePreview };

export type UsePlanChangeResult = {
  // Mantido após fechar, para o conteúdo do diálogo não sumir durante a animação de saída.
  plan: Plan | undefined;
  isDialogOpen: boolean;
  isSubmitting: boolean;
  preview: ChangePreviewState;
  select: (plan: Plan) => void;
  close: () => void;
  confirm: () => Promise<void>;
};

// "Mudar para…" e "Fazer upgrade": abre a confirmação com a prévia da API e troca ao confirmar.
export function usePlanChange(
  current: Subscription | undefined,
  onChanged: () => void,
): UsePlanChangeResult {
  const [plan, setPlan] = useState<Plan | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preview, setPreview] = useState<ChangePreviewState>({ status: 'loading' });
  const isInFlight = useRef(false);
  // Só a prévia do último plano escolhido entra no diálogo.
  const latest = useRef(0);

  const loadPreview = async (subscriptionId: string, planId: string, id: number): Promise<void> => {
    try {
      const result = await previewPlanChange(subscriptionId, planId);
      if (id === latest.current) setPreview({ status: 'ready', preview: result });
    } catch {
      if (id === latest.current) setPreview({ status: 'error' });
    }
  };

  const select = (next: Plan): void => {
    if (current === undefined || isInFlight.current) return;
    latest.current += 1;
    setPlan(next);
    setPreview({ status: 'loading' });
    setIsDialogOpen(true);
    void loadPreview(current.id, next.id, latest.current);
  };

  const confirm = async (): Promise<void> => {
    if (current === undefined || plan === undefined || isInFlight.current) return;
    isInFlight.current = true;
    setIsSubmitting(true);
    try {
      await changePlan(current.id, plan.id);
      toast.success('Plano alterado', `Você já está no plano ${plan.name}.`);
      setIsDialogOpen(false);
      onChanged();
    } catch (cause: unknown) {
      toast.error(ERROR_TITLE, toErrorMessage(cause, UNEXPECTED_ERROR_MESSAGE));
    } finally {
      isInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    plan,
    isDialogOpen,
    isSubmitting,
    preview,
    select,
    close: () => {
      if (!isInFlight.current) setIsDialogOpen(false);
    },
    confirm,
  };
}
