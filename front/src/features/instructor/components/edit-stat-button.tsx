import { Pencil } from 'lucide-react';
import type { ReactElement } from 'react';

type EditStatButtonProps = {
  label: string;
  onClick: () => void;
};

export function EditStatButton({ label, onClick }: EditStatButtonProps): ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="cursor-pointer rounded-md p-1 text-muted transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
    >
      <Pencil aria-hidden="true" className="size-3.5" />
    </button>
  );
}
