import { Building2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';

type InstructorUnitsButtonProps = {
  name: string;
  isDisabled: boolean;
  onClick: () => void;
};

export function InstructorUnitsButton({
  name,
  isDisabled,
  onClick,
}: InstructorUnitsButtonProps): ReactElement {
  return (
    <Button
      variant="secondary"
      className="whitespace-nowrap"
      aria-label={`Unidades de ${name}`}
      disabled={isDisabled}
      onClick={onClick}
    >
      <Building2 aria-hidden="true" className="size-4" />
      Unidades
    </Button>
  );
}
