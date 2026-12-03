import { GripVertical } from 'lucide-react';
import type { KeyboardEvent, ReactElement } from 'react';
import { ICON_BUTTON_CLASSES } from '../constants/exercise-table';
import type { ExerciseReorder } from './exercise-field-row';

type ExerciseDragHandleProps = {
  index: number;
  count: number;
  reorder: Pick<ExerciseReorder, 'onDragStart' | 'onMove'>;
};

// Alça ⋮⋮ do protótipo. Arrastar com o ponteiro; pelo teclado, setas para cima e para baixo.
export function ExerciseDragHandle({
  index,
  count,
  reorder: { onDragStart, onMove },
}: ExerciseDragHandleProps): ReactElement {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const to = event.key === 'ArrowUp' ? index - 1 : event.key === 'ArrowDown' ? index + 1 : index;
    if (to === index || to < 0 || to >= count) return;
    event.preventDefault();
    onMove(to);
  };

  return (
    <button
      type="button"
      data-drag-handle
      aria-label={`Mover exercício ${index + 1} de ${count}. Use as setas para cima e para baixo`}
      disabled={count <= 1}
      onPointerDown={onDragStart}
      onKeyDown={handleKeyDown}
      className={`${ICON_BUTTON_CLASSES} cursor-grab touch-none active:cursor-grabbing`}
    >
      <GripVertical aria-hidden="true" className="size-4" />
    </button>
  );
}
