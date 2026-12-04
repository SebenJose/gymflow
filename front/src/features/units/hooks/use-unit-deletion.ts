'use client';

import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import type { Unit } from '../schemas/unit-schema';
import { deleteUnit } from '../services/units-service';

const DELETE_FALLBACK_MESSAGE = 'Não foi possível excluir a unidade. Tente novamente.';

export type UseUnitDeletionResult = {
  // Mantida após fechar, para o nome não sumir do diálogo durante a animação de saída.
  target: Unit | undefined;
  isDialogOpen: boolean;
  isDeleting: boolean;
  deleteError: string | undefined;
  request: (unit: Unit) => void;
  cancel: () => void;
  confirm: () => Promise<void>;
};

// `onDeleted` recebe o id da unidade excluída, para a tela fechar o painel e recarregar a lista.
export function useUnitDeletion(onDeleted: (unitId: string) => void): UseUnitDeletionResult {
  const [target, setTarget] = useState<Unit | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo clique antes do render não dispara outro DELETE.
  const isInFlight = useRef(false);

  const request = (unit: Unit): void => {
    setTarget(unit);
    setDeleteError(undefined);
    setIsDialogOpen(true);
  };

  const cancel = (): void => {
    if (isInFlight.current) return;
    setIsDialogOpen(false);
  };

  const confirm = async (): Promise<void> => {
    if (target === undefined || isInFlight.current) return;
    isInFlight.current = true;
    setIsDeleting(true);
    try {
      await deleteUnit(target.id);
      toast.success('Unidade excluída', `Unidade ${target.name} removida.`);
      setIsDialogOpen(false);
      onDeleted(target.id);
    } catch (cause: unknown) {
      // 409 (unidade com aulas ou matrículas) chega com a explicação da API; o diálogo fica aberto.
      setDeleteError(toErrorMessage(cause, DELETE_FALLBACK_MESSAGE));
    } finally {
      isInFlight.current = false;
      setIsDeleting(false);
    }
  };

  return { target, isDialogOpen, isDeleting, deleteError, request, cancel, confirm };
}
