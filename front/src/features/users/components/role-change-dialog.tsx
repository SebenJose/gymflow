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
  student: 'A conta passa a usar o app como aluno.',
  instructor: 'A conta passa a ver os alunos e a montar fichas de treino.',
  admin: 'A conta passa a ter acesso total: usuários, planos, matrículas e relatórios.',
};

// Ordem de alcance dos papéis: descer nela tira acessos, e o diálogo diz quais.
const ROLE_RANK: Record<UserRole, number> = { student: 0, instructor: 1, admin: 2 };

// Aluno é o papel de menor alcance: nunca é rebaixado, então não tem entrada aqui.
const LOST_ACCESS: Partial<Record<UserRole, string>> = {
  instructor: 'Perde o acesso aos alunos e às fichas de treino.',
  admin: 'Perde o acesso de administrador: usuários, planos, matrículas e relatórios.',
};

function lostAccess(from: UserRole, to: UserRole): string | undefined {
  return ROLE_RANK[to] < ROLE_RANK[from] ? LOST_ACCESS[from] : undefined;
}

export function RoleChangeDialog({
  isOpen,
  request,
  isSaving,
  error,
  onConfirm,
  onClose,
}: RoleChangeDialogProps): ReactElement {
  const name = request?.user.name ?? '';
  const lost = request ? lostAccess(request.user.role, request.role) : undefined;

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
          {lost ? <p className="text-foreground">{lost}</p> : null}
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
