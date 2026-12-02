import type { ReactElement } from 'react';
import { Select } from '@/components/ui/select';
import { ROLE_LABEL, USER_ROLES, type UserRole } from '@/lib/roles';

type RoleSelectProps = {
  userName: string;
  role: UserRole;
  isDisabled: boolean;
  onChange: (role: UserRole) => void;
};

// O select nativo entrega string; só um valor de USER_ROLES passa, sem asserção de tipo.
function toUserRole(raw: string): UserRole | undefined {
  return USER_ROLES.find((role) => role === raw);
}

export function RoleSelect({
  userName,
  role,
  isDisabled,
  onChange,
}: RoleSelectProps): ReactElement {
  return (
    <div className="w-44">
      <Select
        aria-label={`Papel de ${userName}`}
        value={role}
        disabled={isDisabled}
        onChange={(event) => {
          const next = toUserRole(event.target.value);
          if (next !== undefined) onChange(next);
        }}
      >
        {USER_ROLES.map((option) => (
          <option key={option} value={option}>
            {ROLE_LABEL[option]}
          </option>
        ))}
      </Select>
    </div>
  );
}
