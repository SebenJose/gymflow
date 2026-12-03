import type { ReactElement } from 'react';
import { Select } from '@/components/ui/select';
import { ROLE_LABEL, USER_ROLES, type UserRole } from '@/lib/roles';
import { useRoleDraft } from '../hooks/use-role-draft';

type RoleSelectProps = {
  userName: string;
  role: UserRole;
  isDisabled: boolean;
  onChange: (role: UserRole) => void;
};

export function RoleSelect({
  userName,
  role,
  isDisabled,
  onChange,
}: RoleSelectProps): ReactElement {
  const draft = useRoleDraft(role, onChange);

  return (
    <div className="w-44">
      <Select aria-label={`Papel de ${userName}`} disabled={isDisabled} {...draft}>
        {USER_ROLES.map((option) => (
          <option key={option} value={option}>
            {ROLE_LABEL[option]}
          </option>
        ))}
      </Select>
    </div>
  );
}
