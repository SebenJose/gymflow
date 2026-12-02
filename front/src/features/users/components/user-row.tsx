import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { ROLE_LABEL } from '@/lib/roles';
import type { ManagedUser } from '../schemas/managed-user-schema';

type UserRowProps = {
  user: ManagedUser;
};

// No celular, papel e situação ficam sob o nome; a tabela não cria rolagem horizontal.
export function UserRow({ user }: UserRowProps): ReactElement {
  const roleBadge = <Badge>{ROLE_LABEL[user.role]}</Badge>;
  const statusBadge = (
    <Badge tone={user.isActive ? 'success' : 'neutral'} dot>
      {user.isActive ? 'Ativo' : 'Inativo'}
    </Badge>
  );

  return (
    <tr className="border-t border-border">
      <td className="w-full max-w-0 px-3 py-3 sm:px-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span title={user.name} className="truncate text-[15px] font-semibold text-foreground">
            {user.name}
          </span>
          <span title={user.email} className="truncate text-[13px] text-muted">
            {user.email}
          </span>
          <span className="flex flex-wrap gap-2 pt-1 lg:hidden">
            {roleBadge}
            {statusBadge}
          </span>
        </div>
      </td>
      <td className="hidden px-6 py-3 whitespace-nowrap lg:table-cell">{roleBadge}</td>
      <td className="hidden px-6 py-3 whitespace-nowrap lg:table-cell">{statusBadge}</td>
    </tr>
  );
}
