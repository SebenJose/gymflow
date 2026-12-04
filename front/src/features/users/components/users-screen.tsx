'use client';

import { UserPlus, Users } from 'lucide-react';
import { useEffect, useRef, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { UserRole } from '@/lib/roles';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useCreateUser } from '../hooks/use-create-user';
import { useCurrentUserId } from '../hooks/use-current-user-id';
import { useRoleChange, type UseRoleChangeResult } from '../hooks/use-role-change';
import { useUserActions, type UseUserActionsResult } from '../hooks/use-user-actions';
import { useUsersAdmin, type UseUsersAdminResult } from '../hooks/use-users-admin';
import { CreateUserDialog } from './create-user-dialog';
import { RoleChangeDialog } from './role-change-dialog';
import { ToggleUserDialog } from './toggle-user-dialog';
import { UsersFilters } from './users-filters';
import { UsersSkeleton } from './users-skeleton';
import { UsersTable, type UsersTableProps } from './users-table';

type RowActionProps = Omit<UsersTableProps, 'users'>;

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
  const hasActiveFilter = list.filter.role !== 'all' || list.filter.status !== 'all';

  useEffect(() => {
    if (list.isLoading || !shouldFocusList.current) return;
    shouldFocusList.current = false;
    listRef.current?.focus();
  }, [list.isLoading]);

  const rowActions = buildRowActions({ list, actions, roleChange, currentUserId });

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
          {renderList(list, hasActiveFilter, rowActions)}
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
    </div>
  );
}

type RowActionSources = {
  list: UseUsersAdminResult;
  actions: UseUserActionsResult;
  roleChange: UseRoleChangeResult;
  currentUserId: string | undefined;
};

// Uma ação por vez: um menu ou botão que já estava aberto não começa outra em paralelo.
function buildRowActions({
  list,
  actions,
  roleChange,
  currentUserId,
}: RowActionSources): RowActionProps {
  return {
    currentUserId,
    isBusy: list.isLoading || actions.isBusy || roleChange.isSaving,
    onRoleChange: (user, role) => {
      if (!actions.isBusy) roleChange.requestRoleChange(user, role);
    },
    onToggle: (user) => {
      if (!roleChange.isSaving) actions.requestToggle(user);
    },
  };
}

function renderList(
  list: UseUsersAdminResult,
  hasActiveFilter: boolean,
  rowActions: RowActionProps,
): ReactElement {
  if (list.error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar os usuários" onRetry={list.reload} />
      </Card>
    );
  }
  if (list.isLoading || list.users === undefined) return <UsersSkeleton />;
  if (list.users.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Users}
          title="Nenhum usuário"
          description={
            hasActiveFilter
              ? 'Nenhum usuário com estes filtros.'
              : 'Cadastre o primeiro usuário da academia.'
          }
        />
      </Card>
    );
  }
  return <UsersTable users={list.users} {...rowActions} />;
}
