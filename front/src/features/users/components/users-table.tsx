import type { ReactElement } from 'react';
import type { ManagedUser } from '../schemas/managed-user-schema';
import { UserRow } from './user-row';

type UsersTableProps = {
  users: readonly ManagedUser[];
};

// Contêiner próprio (e não Card) para a tabela encostar nas bordas, como em plans-table.
export function UsersTable({ users }: UsersTableProps): ReactElement {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">Usuários cadastrados</caption>
        <thead className="bg-section">
          <tr>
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
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRow key={user.id} user={user} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
