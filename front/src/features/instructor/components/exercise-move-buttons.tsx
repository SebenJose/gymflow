import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ReactElement } from 'react';
import { ICON_BUTTON_CLASSES } from '../constants/exercise-table';
import type { MoveDirection } from '../hooks/use-exercise-list';

type ExerciseMoveButtonsProps = {
  index: number;
  count: number;
  onMove: (direction: MoveDirection) => void;
};

// Reordenação só na criação: a API define a posição de exercícios já salvos.
export function ExerciseMoveButtons({
  index,
  count,
  onMove,
}: ExerciseMoveButtonsProps): ReactElement {
  const exerciseNumber = index + 1;

  return (
    <div className="flex items-center gap-1 md:flex-col">
      <button
        type="button"
        aria-label={`Subir exercício ${exerciseNumber}`}
        disabled={index === 0}
        onClick={() => onMove('up')}
        className={ICON_BUTTON_CLASSES}
      >
        <ChevronUp aria-hidden="true" className="size-4" />
      </button>
      <button
        type="button"
        aria-label={`Descer exercício ${exerciseNumber}`}
        disabled={index === count - 1}
        onClick={() => onMove('down')}
        className={ICON_BUTTON_CLASSES}
      >
        <ChevronDown aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
