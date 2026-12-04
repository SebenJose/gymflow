import { GripVertical } from 'lucide-react';
import type { KeyboardEvent, PointerEvent, ReactElement } from 'react';
import { ICON_BUTTON_CLASSES } from '../constants/exercise-table';

type WorkoutDragHandleProps = {
  label: string;
  index: number;
  count: number;
  onDragStart: (event: PointerEvent<HTMLElement>) => void;
  onMove: (to: number) => void;
};

// Alça ⋮⋮ da ficha: arrastar com o ponteiro ou setas com ela em foco. Quem não arrasta usa o
// menu ⋯ da linha ("Mover para cima/baixo").
export function WorkoutDragHandle({
  label,
  index,
  count,
  onDragStart,
  onMove,
}: WorkoutDragHandleProps): ReactElement {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    // Com modificador, as setas são atalhos do sistema (ex.: Cmd+↑ no macOS).
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const to = event.key === 'ArrowUp' ? index - 1 : event.key === 'ArrowDown' ? index + 1 : index;
    if (to === index) return;
    event.preventDefault();
    if (to >= 0 && to < count) onMove(to);
  };

  return (
    <button
      type="button"
      data-drag-handle
      aria-label={`Mover ${label}. Setas para cima e para baixo mudam a posição`}
      aria-keyshortcuts="ArrowUp ArrowDown"
      disabled={count <= 1}
      onPointerDown={onDragStart}
      onKeyDown={handleKeyDown}
      className={`${ICON_BUTTON_CLASSES} cursor-grab touch-none active:cursor-grabbing`}
    >
      <GripVertical aria-hidden="true" className="size-4" />
    </button>
  );
}
