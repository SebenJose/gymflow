import { UserCheck, UserX } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';

type ToggleUserButtonProps = {
  name: string;
  isActive: boolean;
  isDisabled: boolean;
  onClick: () => void;
};

// O rótulo diz a ação que vai acontecer: "Desativar" para quem está ativo, "Ativar" para o inverso.
export function ToggleUserButton({
  name,
  isActive,
  isDisabled,
  onClick,
}: ToggleUserButtonProps): ReactElement {
  const label = isActive ? 'Desativar' : 'Ativar';
  const Icon = isActive ? UserX : UserCheck;

  return (
    <Button
      variant="secondary"
      className="whitespace-nowrap"
      aria-label={`${label} ${name}`}
      disabled={isDisabled}
      onClick={onClick}
    >
      <Icon aria-hidden="true" className="size-4" />
      {label}
    </Button>
  );
}
