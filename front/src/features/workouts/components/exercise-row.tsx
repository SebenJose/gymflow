import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { Exercise } from '../schemas/workout-schema';
import { describePrescription } from '../utils/prescription';
import { ExerciseRowStatus } from './exercise-row-status';

const NUMBER_PAD_LENGTH = 2;

export type ExerciseRowState = {
  isCompleted: boolean;
  isSaving: boolean;
  isNext: boolean;
};

type ExerciseRowProps = {
  exercise: Exercise;
  // Ordem na lista, a partir de 1. `exercise.position` começa em 0 e pode ter lacunas.
  number: number;
  state: ExerciseRowState;
  onToggle: () => void;
};

// Uma linha da lista. O label envolve o checkbox: a linha inteira é área de toque e o nome do
// exercício é o rótulo. O próximo pendente ganha fundo e borda de destaque.
export function ExerciseRow({ exercise, number, state, onToggle }: ExerciseRowProps): ReactElement {
  const { isCompleted, isSaving, isNext } = state;
  return (
    <li className="border-t border-border">
      <label
        className={cn(
          'flex cursor-pointer items-center gap-3 border-l-2 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:gap-4 sm:px-6',
          isNext ? 'border-l-primary bg-primary/5' : 'border-l-transparent',
          isSaving && 'cursor-wait',
        )}
      >
        <span className="relative flex size-6 shrink-0">
          <input
            type="checkbox"
            checked={isCompleted}
            onChange={onToggle}
            aria-busy={isSaving || undefined}
            className={cn(
              'peer size-6 cursor-pointer appearance-none rounded-md border-2 border-border-strong',
              'checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-primary',
              isNext && 'border-primary',
            )}
          />
          <Check
            aria-hidden="true"
            strokeWidth={3}
            className="pointer-events-none absolute inset-1 hidden size-4 text-primary-foreground peer-checked:block"
          />
        </span>
        <span className="w-6 shrink-0 font-mono text-sm text-muted tabular-nums">
          {String(number).padStart(NUMBER_PAD_LENGTH, '0')}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              'text-[15px] font-semibold',
              isCompleted ? 'text-muted' : 'text-foreground',
            )}
          >
            {exercise.name}
          </span>
          <span className="text-[13px] text-muted">{describePrescription(exercise)}</span>
        </span>
        <ExerciseRowStatus {...state} />
      </label>
    </li>
  );
}
