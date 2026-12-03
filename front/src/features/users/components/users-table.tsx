import type { ReactElement } from 'react';
import type { UserRole } from '@/lib/roles';
import type { ManagedUser } from '../schemas/managed-user-schema';
import { UserRow } from './user-row';

export type UsersTableProps = {
  users: readonly ManagedUser[];
  currentUserId: string | undefined;
  isBusy: boolean;
  onRoleChange: (user: ManagedUser, role: UserRole) => void;
  onToggle: (user: ManagedUser) => void;
};

// Contêiner próprio (e não Card) para a tabela encostar nas bordas, como em plans-table. Sem
// overflow-hidden, para o menu de papel não ser cortado; os cantos do cabeçalho arredondam à parte.
export function UsersTable({
  users,
  currentUserId,
  isBusy,
  onRoleChange,
  onToggle,
}: UsersTableProps): ReactElement {
  return (
    <div className="rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">Usuários cadastrados</caption>
        <thead>
          <tr className="[&>th]:bg-section [&>th:first-child]:rounded-tl-2xl [&>th:last-child]:rounded-tr-2xl">
            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-muted sm:px-6"
            >
              Usuário
            </th>
            <th
              scope="col"
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted lg:table-cell"
            >
              Papel
            </th>
            <th
              scope="col"
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted lg:table-cell"
            >
              Situação
            </th>
            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-muted sm:px-6"
            >
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isSelf={user.id === currentUserId}
              isBusy={isBusy}
              onRoleChange={onRoleChange}
              onToggle={onToggle}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
