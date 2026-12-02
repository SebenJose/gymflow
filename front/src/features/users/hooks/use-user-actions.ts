'use client';

import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { ROLE_LABEL, type UserRole } from '@/lib/roles';
import { toast } from '@/stores/toast-store';
import type { ManagedUser } from '../schemas/managed-user-schema';
import { updateUser } from '../services/users-admin-service';

const ROLE_ERROR_TITLE = 'Não foi possível alterar o papel';
const ROLE_FALLBACK_MESSAGE = 'Não foi possível alterar o papel. Tente novamente.';
const TOGGLE_FALLBACK_MESSAGE = 'Não foi possível alterar a situação do usuário. Tente novamente.';

export type UseUserActionsResult = {
  isBusy: boolean;
  pendingRoles: ReadonlyMap<string, UserRole>;
  changeRole: (user: ManagedUser, role: UserRole) => Promise<void>;
  toggleTarget: ManagedUser | undefined;
  isToggleOpen: boolean;
  isToggleSaving: boolean;
  toggleError: string | undefined;
  requestToggle: (user: ManagedUser) => void;
  closeToggle: () => void;
  confirmToggle: () => Promise<void>;
};

// Mapa novo a cada troca: o estado anterior não é mutado. Papel undefined remove o pendente.
function withPendingRole(
  previous: ReadonlyMap<string, UserRole>,
  userId: string,
  role: UserRole | undefined,
): ReadonlyMap<string, UserRole> {
  const next = new Map(previous);
  if (role === undefined) next.delete(userId);
  else next.set(userId, role);
  return next;
}

// Troca de papel (direta, com toast) e ativar/desativar (com confirmação). Uma ação por vez:
// a trava síncrona barra envio duplo antes do render, e a tela desabilita as linhas enquanto isso.
// `onChanged` recarrega a lista depois de cada alteração salva.
export function useUserActions(onChanged: () => void): UseUserActionsResult {
  const [pendingRoles, setPendingRoles] = useState<ReadonlyMap<string, UserRole>>(() => new Map());
  const [toggleTarget, setToggleTarget] = useState<ManagedUser | undefined>(undefined);
  const [isToggleOpen, setIsToggleOpen] = useState(false);
  const [isToggleSaving, setIsToggleSaving] = useState(false);
  const [toggleError, setToggleError] = useState<string | undefined>(undefined);
  const inFlight = useRef(false);

  const changeRole = async (user: ManagedUser, role: UserRole): Promise<void> => {
    if (inFlight.current || role === user.role) return;
    inFlight.current = true;
    setPendingRoles((previous) => withPendingRole(previous, user.id, role));
    try {
      const updated = await updateUser(user.id, { role });
      toast.success('Papel atualizado', `${updated.name} agora é ${ROLE_LABEL[updated.role]}.`);
      onChanged();
    } catch (cause: unknown) {
      // Sem recarga, o select volta ao papel que a lista ainda tem, que é o do servidor.
      toast.error(ROLE_ERROR_TITLE, toErrorMessage(cause, ROLE_FALLBACK_MESSAGE));
    } finally {
      inFlight.current = false;
      setPendingRoles((previous) => withPendingRole(previous, user.id, undefined));
    }
  };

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
    isBusy: pendingRoles.size > 0 || isToggleSaving,
    pendingRoles,
    changeRole,
    toggleTarget,
    isToggleOpen,
    isToggleSaving,
    toggleError,
    requestToggle,
    closeToggle,
    confirmToggle,
  };
}
