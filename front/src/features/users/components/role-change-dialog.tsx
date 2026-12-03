'use client';

import { CircleAlert, ShieldCheck } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ROLE_LABEL, type UserRole } from '@/lib/roles';
import type { RoleChangeRequest } from '../hooks/use-role-change';

type RoleChangeDialogProps = {
  isOpen: boolean;
  request: RoleChangeRequest | undefined;
  isSaving: boolean;
  error: string | undefined;
  onConfirm: () => void;
  onClose: () => void;
};

// O que muda para a conta em cada papel novo; o admin decide sabendo o alcance do acesso.
const ROLE_CONSEQUENCE: Record<UserRole, string> = {
  student: 'A conta passa a usar o app como aluno e perde o acesso de equipe.',
  instructor: 'A conta passa a ver os alunos e a montar fichas de treino.',
  admin: 'A conta passa a ter acesso total: usuários, planos, matrículas e relatórios.',
};

export function RoleChangeDialog({
  isOpen,
  request,
  isSaving,
  error,
  onConfirm,
  onClose,
}: RoleChangeDialogProps): ReactElement {
  const name = request?.user.name ?? '';

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={`Alterar o papel de ${name}?`}
      icon={ShieldCheck}
      footer={
        <>
          <Button variant="secondary" className="flex-1" disabled={isSaving} onClick={onClose}>
            Voltar
          </Button>
          <Button className="flex-1" isLoading={isSaving} onClick={onConfirm}>
            Alterar papel
          </Button>
        </>
      }
    >
      {request ? (
        <>
          <p>
            De <strong className="text-foreground">{ROLE_LABEL[request.user.role]}</strong> para{' '}
            <strong className="text-foreground">{ROLE_LABEL[request.role]}</strong>.
          </p>
          <p>{ROLE_CONSEQUENCE[request.role]}</p>
        </>
      ) : null}
      {error ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </Dialog>
  );
}
