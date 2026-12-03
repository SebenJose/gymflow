'use client';

import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { formatDate } from '@/lib/format';
import { toast } from '@/stores/toast-store';
import type { Subscription } from '../schemas/plan-schema';
import { cancelPlan } from '../services/plans-service';

const UNEXPECTED_ERROR_MESSAGE = 'Não foi possível cancelar o plano. Tente novamente.';
const ERROR_TITLE = 'Não foi possível cancelar o plano';

export type UsePlanCancellationResult = {
  isDialogOpen: boolean;
  isSubmitting: boolean;
  open: () => void;
  close: () => void;
  confirm: () => Promise<void>;
};

// "Cancelar plano": confirmação antes, porque o cancelamento não se desfaz.
export function usePlanCancellation(
  current: Subscription | undefined,
  onCancelled: () => void,
): UsePlanCancellationResult {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isInFlight = useRef(false);

  const confirm = async (): Promise<void> => {
    if (current === undefined || isInFlight.current) return;
    isInFlight.current = true;
    setIsSubmitting(true);
    try {
      const cancelled = await cancelPlan(current.id);
      const until =
        cancelled.accessUntil === null ? '' : ` Acesso até ${formatDate(cancelled.accessUntil)}.`;
      toast.success('Plano cancelado', `As próximas mensalidades foram canceladas.${until}`);
      setIsDialogOpen(false);
      onCancelled();
    } catch (cause: unknown) {
      toast.error(ERROR_TITLE, toErrorMessage(cause, UNEXPECTED_ERROR_MESSAGE));
    } finally {
      isInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    isDialogOpen,
    isSubmitting,
    open: () => setIsDialogOpen(true),
    close: () => {
      if (!isInFlight.current) setIsDialogOpen(false);
    },
    confirm,
  };
}
