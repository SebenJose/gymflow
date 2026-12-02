'use client';

import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import type { GymClass } from '../schemas/class-schema';
import { deleteClass } from '../services/classes-staff-service';

const DELETE_FALLBACK_MESSAGE = 'Não foi possível concluir. Tente novamente.';
const SUCCESS_TITLE = 'Aula excluída';
const ERROR_TITLE = 'Não foi possível excluir a aula';

export type UseClassDeletionResult = {
  // Mantido após fechar, para o nome não sumir do diálogo durante a animação de saída.
  target: GymClass | undefined;
  isDialogOpen: boolean;
  isDeleting: boolean;
  deleteError: string | undefined;
  request: (gymClass: GymClass) => void;
  cancel: () => void;
  confirm: () => Promise<void>;
};

// `onDeleted` recarrega a lista depois da exclusão.
export function useClassDeletion(onDeleted: () => void): UseClassDeletionResult {
  const [target, setTarget] = useState<GymClass | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo clique antes do render não dispara outro DELETE.
  const isInFlight = useRef(false);

  const request = (gymClass: GymClass): void => {
    setTarget(gymClass);
    setDeleteError(undefined);
    setIsDialogOpen(true);
  };

  // Durante o DELETE o diálogo não fecha, para a resposta não fechar um diálogo de outra aula.
  const cancel = (): void => {
    if (isInFlight.current) return;
    setIsDialogOpen(false);
  };

  const confirm = async (): Promise<void> => {
    if (target === undefined || isInFlight.current) return;
    isInFlight.current = true;
    setIsDeleting(true);
    try {
      await deleteClass(target.id);
      toast.success(SUCCESS_TITLE, `Aula ${target.name} removida.`);
      setIsDialogOpen(false);
      onDeleted();
    } catch (cause: unknown) {
      // 409 chega com a explicação da API; o diálogo fica aberto para ler.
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
