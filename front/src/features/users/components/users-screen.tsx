'use client';

import { UserPlus } from 'lucide-react';
import { useEffect, useRef, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { UserRole } from '@/lib/roles';
import {
  InstructorUnitsDialog,
  useInstructorUnits,
  type UseInstructorUnitsResult,
} from '@/features/units';
import { useCreateUser } from '../hooks/use-create-user';
import { useCurrentUserId } from '../hooks/use-current-user-id';
import { useRoleChange, type UseRoleChangeResult } from '../hooks/use-role-change';
import { useUserActions, type UseUserActionsResult } from '../hooks/use-user-actions';
import { useUsersAdmin, type UseUsersAdminResult } from '../hooks/use-users-admin';
import { CreateUserDialog } from './create-user-dialog';
import { RoleChangeDialog } from './role-change-dialog';
import { ToggleUserDialog } from './toggle-user-dialog';
import { UsersFilters } from './users-filters';
import { UsersList, type RowActionProps } from './users-list';

type UsersScreenProps = {
  // Abre a criação já neste papel (link "Novo aluno" da Visão geral).
  createRole?: UserRole | undefined;
};

// Gestão de usuários do admin: liga lista, filtros, criação e ações por linha. Esqueleto em toda carga, inclusive recargas.
export function UsersScreen({ createRole }: UsersScreenProps): ReactElement {
  const list = useUsersAdmin();
  const create = useCreateUser(list.reload, createRole);
  const currentUserId = useCurrentUserId();
  // Depois de uma ação a linha some do DOM (esqueleto na recarga): o foco vai à região da lista, não ao body.
  const listRef = useRef<HTMLElement>(null);
  const shouldFocusList = useRef(false);
  const reloadAfterChange = (): void => {
    shouldFocusList.current = true;
    list.reload();
  };
  const actions = useUserActions(reloadAfterChange);
  const roleChange = useRoleChange(reloadAfterChange);
  // O vínculo com unidades não muda a lista: não recarrega.
  const instructorUnits = useInstructorUnits();
  const hasActiveFilter = list.filter.role !== 'all' || list.filter.status !== 'all';

  useEffect(() => {
    if (list.isLoading || !shouldFocusList.current) return;
    shouldFocusList.current = false;
    listRef.current?.focus();
  }, [list.isLoading]);

  const rowActions = buildRowActions({ list, actions, roleChange, instructorUnits, currentUserId });

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl">
            Usuários
          </h1>
          <p className="text-[15px] text-muted">
            Alunos, instrutores e administradores da academia.
          </p>
        </div>
        <Button
          onClick={create.openCreate}
          className="shrink-0 self-start whitespace-nowrap sm:self-auto"
        >
          <UserPlus aria-hidden="true" className="size-4" />
          Novo usuário
        </Button>
      </header>

      <div className="flex flex-col gap-6">
        <UsersFilters filter={list.filter} onChange={list.changeFilter} />
        <section ref={listRef} tabIndex={-1} aria-label="Lista de usuários">
          <UsersList list={list} hasActiveFilter={hasActiveFilter} rowActions={rowActions} />
        </section>
      </div>

      <CreateUserDialog
        isOpen={create.isOpen}
        form={create.form}
        submission={{
          isPending: create.isSubmitting,
          error: create.submitError,
          submit: create.submit,
        }}
        onClose={create.close}
      />

      <ToggleUserDialog
        isOpen={actions.isToggleOpen}
        user={actions.toggleTarget}
        isSaving={actions.isToggleSaving}
        error={actions.toggleError}
        onConfirm={actions.confirmToggle}
        onClose={actions.closeToggle}
      />

      <RoleChangeDialog
        isOpen={roleChange.isOpen}
        request={roleChange.request}
        isSaving={roleChange.isSaving}
        error={roleChange.error}
        onConfirm={roleChange.confirm}
        onClose={roleChange.close}
      />

      <InstructorUnitsDialog control={instructorUnits} />
    </div>
  );
}

type RowActionSources = {
  list: UseUsersAdminResult;
  actions: UseUserActionsResult;
  roleChange: UseRoleChangeResult;
  instructorUnits: UseInstructorUnitsResult;
  currentUserId: string | undefined;
};

// Uma ação por vez: um menu ou botão que já estava aberto não começa outra em paralelo.
function buildRowActions({
  list,
  actions,
  roleChange,
  instructorUnits,
  currentUserId,
}: RowActionSources): RowActionProps {
  const isSaving = actions.isBusy || roleChange.isSaving || instructorUnits.isSaving;
  return {
    currentUserId,
    isBusy: list.isLoading || isSaving,
    actions: {
      onRoleChange: (user, role) => {
        if (!isSaving) roleChange.requestRoleChange(user, role);
      },
      onToggle: (user) => {
        if (!isSaving) actions.requestToggle(user);
      },
      onEditUnits: (user) => {
        if (!isSaving) instructorUnits.open({ id: user.id, name: user.name });
      },
    },
  };
}
