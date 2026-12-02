'use client';

import { useCallback, useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import type { UserRole } from '@/lib/roles';
import { useAsync } from '@/lib/use-async';
import type { ManagedUser } from '../schemas/managed-user-schema';
import { listUsers, type ListUsersFilter } from '../services/users-admin-service';

export type RoleFilter = 'all' | UserRole;
export type StatusFilter = 'all' | 'active' | 'inactive';

export type UsersFilter = {
  role: RoleFilter;
  status: StatusFilter;
};

export const INITIAL_USERS_FILTER: UsersFilter = { role: 'all', status: 'all' };

export type UseUsersAdminResult = {
  users: ManagedUser[] | undefined;
  error: ApiError | undefined;
  isLoading: boolean;
  reload: () => void;
  filter: UsersFilter;
  changeFilter: (next: UsersFilter) => void;
};

// "Todos" não vai à API: parâmetro ausente significa sem filtro.
function toListFilter(filter: UsersFilter): ListUsersFilter {
  return {
    role: filter.role === 'all' ? undefined : filter.role,
    isActive: filter.status === 'all' ? undefined : filter.status === 'active',
  };
}

// Lista de usuários do admin com filtros. Mudar o filtro recarrega no mesmo handler (ver useAsync).
export function useUsersAdmin(): UseUsersAdminResult {
  const [filter, setFilter] = useState<UsersFilter>(INITIAL_USERS_FILTER);
  const loadUsers = useCallback(
    (): Promise<ManagedUser[]> => listUsers(toListFilter(filter)),
    [filter],
  );
  const list = useAsync(loadUsers);

  const changeFilter = (next: UsersFilter): void => {
    setFilter(next);
    list.reload();
  };

  return {
    users: list.data,
    error: list.error,
    isLoading: list.isLoading,
    reload: list.reload,
    filter,
    changeFilter,
  };
}
