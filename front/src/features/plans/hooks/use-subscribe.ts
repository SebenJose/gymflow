import { useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';
import { toast } from '@/stores/toast-store';
import type { Plan } from '../schemas/plan-schema';
import { subscribe } from '../services/plans-service';

const UNEXPECTED_ERROR_MESSAGE = 'Não foi possível concluir. Tente novamente.';
const SUCCESS_TITLE = 'Plano contratado';
const ERROR_TITLE = 'Não foi possível contratar o plano';

export type UseSubscribeResult = {
  // Mantido após fechar, para o conteúdo do diálogo não sumir durante a animação de saída.
  plan: Plan | undefined;
  isDialogOpen: boolean;
  isSubmitting: boolean;
  select: (plan: Plan) => void;
  close: () => void;
  confirm: () => Promise<void>;
};

function toErrorMessage(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : UNEXPECTED_ERROR_MESSAGE;
}

// `onSubscribed` recarrega as matrículas depois de uma contratação bem-sucedida.
export function useSubscribe(onSubscribed: () => void): UseSubscribeResult {
  const [plan, setPlan] = useState<Plan | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Trava síncrona: um segundo clique antes do render não pode disparar outra contratação.
  const isInFlight = useRef(false);

  const select = (next: Plan): void => {
    setPlan(next);
    setIsDialogOpen(true);
  };

  const close = (): void => {
    setIsDialogOpen(false);
  };

  const confirm = async (): Promise<void> => {
    if (plan === undefined || isInFlight.current) return;
    isInFlight.current = true;
    setIsSubmitting(true);
    try {
      await subscribe(plan.id);
      toast.success(SUCCESS_TITLE, `Plano ${plan.name} ativo.`);
      setIsDialogOpen(false);
      onSubscribed();
    } catch (cause: unknown) {
      toast.error(ERROR_TITLE, toErrorMessage(cause));
    } finally {
      isInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return { plan, isDialogOpen, isSubmitting, select, close, confirm };
}
