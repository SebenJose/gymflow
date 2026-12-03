'use client';

import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import type { ManagedUser } from '../schemas/managed-user-schema';
import { updateUser } from '../services/users-admin-service';

const TOGGLE_FALLBACK_MESSAGE = 'Não foi possível alterar a situação do usuário. Tente novamente.';

export type UseUserActionsResult = {
  isBusy: boolean;
  toggleTarget: ManagedUser | undefined;
  isToggleOpen: boolean;
  isToggleSaving: boolean;
  toggleError: string | undefined;
  requestToggle: (user: ManagedUser) => void;
  closeToggle: () => void;
  confirmToggle: () => Promise<void>;
};

// Ativar/desativar com confirmação. A trava síncrona barra envio duplo antes do render,
// e a tela desabilita as linhas enquanto isso.
// `onChanged` recarrega a lista depois de cada alteração salva.
export function useUserActions(onChanged: () => void): UseUserActionsResult {
  const [toggleTarget, setToggleTarget] = useState<ManagedUser | undefined>(undefined);
  const [isToggleOpen, setIsToggleOpen] = useState(false);
  const [isToggleSaving, setIsToggleSaving] = useState(false);
  const [toggleError, setToggleError] = useState<string | undefined>(undefined);
  const inFlight = useRef(false);

  const requestToggle = (user: ManagedUser): void => {
    setToggleTarget(user);
    setToggleError(undefined);
    setIsToggleOpen(true);
  };

  // Durante o envio o diálogo não fecha: a resposta chegaria em um diálogo já descartado.
  const closeToggle = (): void => {
    if (inFlight.current) return;
    setIsToggleOpen(false);
  };

  const confirmToggle = async (): Promise<void> => {
    if (toggleTarget === undefined || inFlight.current) return;
    inFlight.current = true;
    setIsToggleSaving(true);
    setToggleError(undefined);
    try {
      const updated = await updateUser(toggleTarget.id, { isActive: !toggleTarget.isActive });
      toast.success(updated.isActive ? 'Usuário ativado' : 'Usuário desativado', updated.name);
      setIsToggleOpen(false);
      onChanged();
    } catch (cause: unknown) {
      // Erro fica no alerta do diálogo (sem toast): o usuário lê a razão e tenta de novo ou volta.
      setToggleError(toErrorMessage(cause, TOGGLE_FALLBACK_MESSAGE));
    } finally {
      inFlight.current = false;
      setIsToggleSaving(false);
    }
  };

  return {
    isBusy: isToggleSaving,
    toggleTarget,
    isToggleOpen,
    isToggleSaving,
    toggleError,
    requestToggle,
    closeToggle,
    confirmToggle,
  };
}
