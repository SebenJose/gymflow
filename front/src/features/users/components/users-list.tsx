import { Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import type { UseUsersAdminResult } from '../hooks/use-users-admin';
import { UsersSkeleton } from './users-skeleton';
import { UsersTable, type UsersTableProps } from './users-table';

export type RowActionProps = Omit<UsersTableProps, 'users'>;

type UsersListProps = {
  list: UseUsersAdminResult;
  hasActiveFilter: boolean;
  rowActions: RowActionProps;
};

// Estado da lista: erro, esqueleto (em toda carga, inclusive recargas), vazio ou tabela.
export function UsersList({ list, hasActiveFilter, rowActions }: UsersListProps): ReactElement {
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
