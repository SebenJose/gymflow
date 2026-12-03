'use client';

import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { ROLE_LABEL, type UserRole } from '@/lib/roles';
import { toast } from '@/stores/toast-store';
import type { ManagedUser } from '../schemas/managed-user-schema';
import { updateUser } from '../services/users-admin-service';

const ROLE_FALLBACK_MESSAGE = 'Não foi possível alterar o papel. Tente novamente.';

export type RoleChangeRequest = {
  user: ManagedUser;
  role: UserRole;
};

export type UseRoleChangeResult = {
  request: RoleChangeRequest | undefined;
  isOpen: boolean;
  isSaving: boolean;
  error: string | undefined;
  requestRoleChange: (user: ManagedUser, role: UserRole) => void;
  close: () => void;
  confirm: () => Promise<void>;
};

// Escolher outro papel no select só abre a confirmação: promover alguém a admin num clique
// errado daria acesso total ao sistema. O select continua no papel atual até salvar.
export function useRoleChange(onChanged: () => void): UseRoleChangeResult {
  const [request, setRequest] = useState<RoleChangeRequest | undefined>(undefined);
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const inFlight = useRef(false);

  const requestRoleChange = (user: ManagedUser, role: UserRole): void => {
    if (inFlight.current || role === user.role) return;
    setRequest({ user, role });
    setError(undefined);
    setIsOpen(true);
  };

  // Durante o envio o diálogo não fecha: a resposta chegaria em um diálogo já descartado.
  const close = (): void => {
    if (inFlight.current) return;
    setIsOpen(false);
  };

  const confirm = async (): Promise<void> => {
    if (request === undefined || inFlight.current) return;
    inFlight.current = true;
    setIsSaving(true);
    setError(undefined);
    try {
      const updated = await updateUser(request.user.id, { role: request.role });
      toast.success('Papel atualizado', `${updated.name} agora é ${ROLE_LABEL[updated.role]}.`);
      setIsOpen(false);
      onChanged();
    } catch (cause: unknown) {
      // Erro fica no alerta do diálogo: o admin lê a razão e tenta de novo ou volta.
      setError(toErrorMessage(cause, ROLE_FALLBACK_MESSAGE));
    } finally {
      inFlight.current = false;
      setIsSaving(false);
    }
  };

  return { request, isOpen, isSaving, error, requestRoleChange, close, confirm };
}
