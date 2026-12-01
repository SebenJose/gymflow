import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { Exercise } from '../schemas/workout-schema';

const LOAD_LOCALE = 'pt-BR';
const LOAD_MAX_FRACTION_DIGITS = 2;
const NUMBER_PAD_LENGTH = 2;

type ExerciseRowState = {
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

// Só mostra o que a ficha tem: carga e descanso podem ser nulos.
function describePrescription(exercise: Exercise): string {
  const parts = [`${exercise.sets} × ${exercise.reps}`];
  if (exercise.loadKg !== null) {
    const load = exercise.loadKg.toLocaleString(LOAD_LOCALE, {
      maximumFractionDigits: LOAD_MAX_FRACTION_DIGITS,
    });
    parts.push(`${load} kg`);
  }
  if (exercise.restSeconds !== null) parts.push(`descanso ${exercise.restSeconds}s`);
  return parts.join(' · ');
}

function statusLabel(isCompleted: boolean, isSaving: boolean): string | null {
  if (isSaving) return 'Salvando…';
  return isCompleted ? 'Feito' : null;
}

// Cada exercício é um cartão. O próximo pendente ganha a borda de destaque.
// O label envolve o checkbox: a linha inteira vira área de toque e o nome do exercício é o rótulo.
export function ExerciseRow({ exercise, number, state, onToggle }: ExerciseRowProps): ReactElement {
  const { isCompleted, isSaving, isNext } = state;
  const status = statusLabel(isCompleted, isSaving);
  return (
    <li
      className={cn('rounded-2xl border bg-surface', isNext ? 'border-primary' : 'border-border')}
    >
      <label
        className={cn(
          'flex cursor-pointer items-center gap-4 rounded-2xl px-4 py-4 transition-colors hover:bg-surface-2',
          isSaving && 'cursor-wait',
        )}
      >
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={onToggle}
          aria-busy={isSaving || undefined}
          className="size-5 shrink-0 cursor-pointer accent-primary"
        />
        <span className="w-6 shrink-0 text-sm text-muted tabular-nums">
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
          <span className="text-sm text-muted">{describePrescription(exercise)}</span>
          {exercise.notes !== null ? (
            <span className="text-sm text-muted">Obs.: {exercise.notes}</span>
          ) : null}
        </span>
        {status === null ? null : (
          <span className="shrink-0 text-xs font-semibold text-success">{status}</span>
        )}
      </label>
    </li>
  );
}
