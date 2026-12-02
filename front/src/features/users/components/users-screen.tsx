'use client';

import { UserPlus, Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useCreateUser } from '../hooks/use-create-user';
import { useUsersAdmin, type UseUsersAdminResult } from '../hooks/use-users-admin';
import { CreateUserDialog } from './create-user-dialog';
import { UsersFilters } from './users-filters';
import { UsersSkeleton } from './users-skeleton';
import { UsersTable } from './users-table';

// Gestão de usuários do admin: liga lista, filtros e criação. Esqueleto em toda carga, inclusive recargas de filtro.
export function UsersScreen(): ReactElement {
  const list = useUsersAdmin();
  const create = useCreateUser(list.reload);
  const hasActiveFilter = list.filter.role !== 'all' || list.filter.status !== 'all';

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
        {renderList(list, hasActiveFilter)}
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
    </div>
  );
}

function renderList(list: UseUsersAdminResult, hasActiveFilter: boolean): ReactElement {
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
  return <UsersTable users={list.users} />;
}
