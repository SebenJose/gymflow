import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { ROLE_LABEL, type UserRole } from '@/lib/roles';
import type { ManagedUser } from '../schemas/managed-user-schema';
import { RoleSelect } from './role-select';
import { ToggleUserButton } from './toggle-user-button';

type UserRowProps = {
  user: ManagedUser;
  pendingRole: UserRole | undefined;
  isSelf: boolean;
  isBusy: boolean;
  onRoleChange: (user: ManagedUser, role: UserRole) => void;
  onToggle: (user: ManagedUser) => void;
};

// No celular, papel e situação ficam sob o nome; a tabela não cria rolagem horizontal.
// As ações ficam empilhadas no celular e lado a lado a partir de `sm`.
export function UserRow({
  user,
  pendingRole,
  isSelf,
  isBusy,
  onRoleChange,
  onToggle,
}: UserRowProps): ReactElement {
  const roleBadge = <Badge>{ROLE_LABEL[user.role]}</Badge>;
  const statusBadge = (
    <Badge tone={user.isActive ? 'success' : 'neutral'} dot>
      {user.isActive ? 'Ativo' : 'Inativo'}
    </Badge>
  );
  // Nem a própria conta nem outra ação em andamento: as linhas ficam travadas.
  const isDisabled = isSelf || isBusy;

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
      <td className="px-3 py-3 sm:px-6">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
          <RoleSelect
            userName={user.name}
            role={pendingRole ?? user.role}
            isDisabled={isDisabled}
            onChange={(role) => onRoleChange(user, role)}
          />
          <ToggleUserButton
            name={user.name}
            isActive={user.isActive}
            isDisabled={isDisabled}
            onClick={() => onToggle(user)}
          />
        </div>
        {isSelf ? (
          <p className="pt-1 text-xs text-muted">Você não pode alterar a própria conta</p>
        ) : null}
      </td>
    </tr>
  );
}
