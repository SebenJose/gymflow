'use client';

import { CircleAlert, UserCheck, UserX } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { ManagedUser } from '../schemas/managed-user-schema';

type ToggleUserDialogProps = {
  isOpen: boolean;
  user: ManagedUser | undefined;
  isSaving: boolean;
  error: string | undefined;
  onConfirm: () => void;
  onClose: () => void;
};

// Confirmação para ativar e desativar. A troca de papel não passa por aqui (é reversível, com toast).
export function ToggleUserDialog({
  isOpen,
  user,
  isSaving,
  error,
  onConfirm,
  onClose,
}: ToggleUserDialogProps): ReactElement {
  const willDeactivate = user?.isActive === true;
  const name = user?.name ?? '';
  const title = willDeactivate ? `Desativar ${name}?` : `Ativar ${name}?`;
  const description = willDeactivate
    ? 'O acesso é bloqueado na hora. Você pode reativar o usuário depois.'
    : 'O usuário volta a ter acesso à academia na hora.';

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={title}
      icon={willDeactivate ? UserX : UserCheck}
      footer={
        <>
          <Button variant="secondary" className="flex-1" disabled={isSaving} onClick={onClose}>
            Voltar
          </Button>
          <Button
            variant={willDeactivate ? 'danger' : 'primary'}
            className="flex-1"
            isLoading={isSaving}
            onClick={onConfirm}
          >
            {willDeactivate ? 'Desativar' : 'Ativar'}
          </Button>
        </>
      }
    >
      <p>{description}</p>
      {error ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </Dialog>
  );
}
