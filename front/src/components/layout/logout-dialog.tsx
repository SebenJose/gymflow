'use client';

import { LogOut } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

type LogoutDialogProps = {
  isOpen: boolean;
  isLoggingOut: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function LogoutDialog({
  isOpen,
  isLoggingOut,
  onCancel,
  onConfirm,
}: LogoutDialogProps): ReactElement {
  return (
    <Dialog
      open={isOpen}
      onClose={onCancel}
      title="Sair da conta?"
      icon={LogOut}
      footer={
        <>
          <Button variant="secondary" className="flex-1" disabled={isLoggingOut} onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="primary" className="flex-1" isLoading={isLoggingOut} onClick={onConfirm}>
            Sair
          </Button>
        </>
      }
    >
      <p>Você vai precisar entrar de novo com seu e-mail e senha para continuar.</p>
    </Dialog>
  );
}
