import type { ReactElement } from 'react';
import { EXERCISE_TRACK_CLASSES } from '../constants/exercise-table';

// Cabeçalho só no desktop: no celular cada campo traz o próprio rótulo.
export function ExerciseTableHeader(): ReactElement {
  return (
    <div
      aria-hidden="true"
      className={`hidden items-center gap-3 border-y border-border bg-surface-2 px-6 py-2.5 text-xs font-medium text-muted md:grid ${EXERCISE_TRACK_CLASSES}`}
    >
      <span />
      <span>Exercício</span>
      <span>Séries</span>
      <span>Repetições</span>
      <span>Carga (kg)</span>
      <span>Descanso (s)</span>
      <span>Observação</span>
      <span />
    </div>
  );
}
