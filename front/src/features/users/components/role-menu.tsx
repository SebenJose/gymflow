'use client';

import { Check, ChevronDown, Dumbbell, ShieldCheck, User, type LucideIcon } from 'lucide-react';
import { useId, useRef, useState, type ReactElement } from 'react';
import { ActionMenuList, type ActionMenuItem } from '@/components/ui/action-menu-list';
import { CONTROL_BASE_CLASSES } from '@/components/ui/input';
import { ROLE_LABEL, USER_ROLES, type UserRole } from '@/lib/roles';

type RoleMenuProps = {
  userName: string;
  role: UserRole;
  isDisabled: boolean;
  onChange: (role: UserRole) => void;
};

const ROLE_ICON: Record<UserRole, LucideIcon> = {
  student: User,
  instructor: Dumbbell,
  admin: ShieldCheck,
};

// Menu no lugar do select nativo: o select fechado troca de opção a cada seta, e cada troca
// abriria a confirmação. No menu as setas só andam pelos itens; Enter ou clique escolhem.
export function RoleMenu({ userName, role, isDisabled, onChange }: RoleMenuProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const label = `Papel de ${userName}`;

  const close = (returnFocus: boolean): void => {
    setIsOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const items: ActionMenuItem[] = USER_ROLES.map((option) => ({
    label: option === role ? `${ROLE_LABEL[option]} (atual)` : ROLE_LABEL[option],
    icon: option === role ? Check : ROLE_ICON[option],
    // Menu aberto quando a linha trava (outra ação começou): nenhum item escolhe.
    disabled: isDisabled || option === role,
    onSelect: () => onChange(option),
  }));

  return (
    <div className="relative w-44">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${label}: ${ROLE_LABEL[role]}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        disabled={isDisabled}
        onClick={() => setIsOpen((current) => !current)}
        className={`${CONTROL_BASE_CLASSES} flex h-12 cursor-pointer items-center justify-between gap-2 text-left`}
      >
        {ROLE_LABEL[role]}
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted" />
      </button>
      {isOpen ? (
        <ActionMenuList
          id={menuId}
          label={label}
          items={items}
          triggerRef={triggerRef}
          onClose={close}
        />
      ) : null}
    </div>
  );
}
