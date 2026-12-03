import { PartyPopper } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import type { ProgressSummary } from '../utils/progress';
import { ProgressBar } from './progress-bar';

const MIN_BAR_MAX = 1;

type ExerciseListCardProps = {
  progress: ProgressSummary;
  // As linhas (<ExerciseRow>) da lista.
  children: ReactNode;
};

// Cartão "Exercícios" com o progresso de hoje no topo e uma linha por exercício.
export function ExerciseListCard({ progress, children }: ExerciseListCardProps): ReactElement {
  const { completed, total } = progress;
  const isDone = total > 0 && completed === total;

  return (
    <section
      aria-labelledby="exercise-list-title"
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="flex flex-col gap-4 px-4 pt-5 pb-5 sm:px-6 sm:pt-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="exercise-list-title" className="text-lg font-semibold text-foreground">
            Exercícios
          </h2>
          <p className="text-sm text-muted">
            {completed} de {total} concluídos
          </p>
        </div>
        <ProgressBar
          value={completed}
          max={Math.max(total, MIN_BAR_MAX)}
          label="Progresso da ficha"
        />
        {isDone ? (
          <p role="status" className="flex items-center gap-2 text-sm font-semibold text-success">
            <PartyPopper aria-hidden="true" className="size-4 shrink-0" />
            Parabéns! Você concluiu todos os exercícios desta ficha.
          </p>
        ) : null}
      </div>
      <ol>{children}</ol>
    </section>
  );
}
