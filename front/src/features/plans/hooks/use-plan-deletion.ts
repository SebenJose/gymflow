'use client';

import { useRef, useState } from 'react';
import { toast } from '@/stores/toast-store';
import type { Plan } from '../schemas/plan-schema';
import { deletePlan } from '../services/plans-admin-service';
import { toErrorMessage } from '../utils/error-message';

const DELETE_FALLBACK_MESSAGE = 'Não foi possível concluir. Tente novamente.';
const SUCCESS_TITLE = 'Plano excluído';
const ERROR_TITLE = 'Não foi possível excluir o plano';

export type UsePlanDeletionResult = {
  // Mantido após fechar, para o nome não sumir do diálogo durante a animação de saída.
  target: Plan | undefined;
  isDialogOpen: boolean;
  isDeleting: boolean;
  deleteError: string | undefined;
  request: (plan: Plan) => void;
  cancel: () => void;
  confirm: () => Promise<void>;
};

// `onDeleted` recebe o id do plano excluído, para a lista tirá-lo na hora.
export function usePlanDeletion(onDeleted: (planId: string) => void): UsePlanDeletionResult {
  const [target, setTarget] = useState<Plan | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo clique antes do render não dispara outro DELETE.
  const isInFlight = useRef(false);

  const request = (plan: Plan): void => {
    setTarget(plan);
    setDeleteError(undefined);
    setIsDialogOpen(true);
  };

  // Durante o DELETE o diálogo não fecha, para a resposta não fechar um diálogo de outro plano.
  const cancel = (): void => {
    if (isInFlight.current) return;
    setIsDialogOpen(false);
  };

  const confirm = async (): Promise<void> => {
    if (target === undefined || isInFlight.current) return;
    const planId = target.id;
    isInFlight.current = true;
    setIsDeleting(true);
    try {
      await deletePlan(planId);
      toast.success(SUCCESS_TITLE, `Plano ${target.name} removido.`);
      setIsDialogOpen(false);
      onDeleted(planId);
    } catch (cause: unknown) {
      // 409 chega com a explicação da API (ex.: plano com matrículas); o diálogo fica aberto para ler.
      const message = toErrorMessage(cause, DELETE_FALLBACK_MESSAGE);
      setDeleteError(message);
      toast.error(ERROR_TITLE, message);
    } finally {
      isInFlight.current = false;
      setIsDeleting(false);
    }
  };

  return { target, isDialogOpen, isDeleting, deleteError, request, cancel, confirm };
}
