import { z } from 'zod';
import { api } from '@/lib/api-client';
import type { UserRole } from '@/lib/roles';
import type { CreateUserInput } from '../schemas/create-user-schema';
import { managedUserSchema, type ManagedUser } from '../schemas/managed-user-schema';

const USERS_PATH = '/users';

// Filtro ausente não vai na query: a API lista todos os papéis e situações.
export type ListUsersFilter = {
  role?: UserRole | undefined;
  isActive?: boolean | undefined;
};

// Só os campos enviados são alterados. Desativar ou rebaixar a própria conta responde 403.
export type UserChanges = {
  role?: UserRole | undefined;
  isActive?: boolean | undefined;
};

export function listUsers(filter: ListUsersFilter): Promise<ManagedUser[]> {
  return api.get(USERS_PATH, z.array(managedUserSchema), filter);
}

export function createUser(input: CreateUserInput): Promise<ManagedUser> {
  return api.post(USERS_PATH, managedUserSchema, input);
}

export function updateUser(id: string, changes: UserChanges): Promise<ManagedUser> {
  return api.patch(`${USERS_PATH}/${encodeURIComponent(id)}`, managedUserSchema, changes);
}
