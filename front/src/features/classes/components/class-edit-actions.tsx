import { Trash2, Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { GymClass } from '../schemas/class-schema';

type ClassEditActionsProps = {
  gymClass: GymClass;
  onRoster: (gymClass: GymClass) => void;
  onDelete: (gymClass: GymClass) => void;
  // Durante o salvamento o diálogo de edição não fecha: abrir outro por cima confundiria.
  isDisabled: boolean;
};

// Na grade o cartão abre a edição; inscritos e exclusão ficam aqui, no topo do diálogo.
export function ClassEditActions({
  gymClass,
  onRoster,
  onDelete,
  isDisabled,
}: ClassEditActionsProps): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border pb-5">
      <Button variant="secondary" disabled={isDisabled} onClick={() => onRoster(gymClass)}>
        <Users aria-hidden="true" className="size-4" />
        Inscritos ({gymClass.bookedCount}/{gymClass.capacity})
      </Button>
      <Button variant="danger" disabled={isDisabled} onClick={() => onDelete(gymClass)}>
        <Trash2 aria-hidden="true" className="size-4" />
        Excluir aula
      </Button>
    </div>
  );
}
