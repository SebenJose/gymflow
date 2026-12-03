import { GripVertical } from 'lucide-react';
import type { KeyboardEvent, ReactElement } from 'react';
import { ICON_BUTTON_CLASSES } from '../constants/exercise-table';
import { ScreenReaderMoveButtons } from './screen-reader-move-buttons';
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
    // Com modificador, as setas são atalhos do sistema (ex.: Cmd+↑ no macOS).
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const to = event.key === 'ArrowUp' ? index - 1 : event.key === 'ArrowDown' ? index + 1 : index;
    if (to === index) return;
    // Nas pontas a seta não move nada, mas também não deve rolar a página.
    event.preventDefault();
    if (to >= 0 && to < count) onMove(to);
  };

  return (
    <>
      <ScreenReaderMoveButtons index={index} count={count} onMove={onMove} />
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
    </>
  );
}
