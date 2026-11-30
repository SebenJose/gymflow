import { PartyPopper } from 'lucide-react';
import type { ReactElement } from 'react';
import type { ProgressSummary } from '../utils/progress';
import { ProgressBar } from './progress-bar';

type WorkoutProgressProps = {
  progress: ProgressSummary;
};

const MIN_BAR_MAX = 1;

export function WorkoutProgress({ progress }: WorkoutProgressProps): ReactElement {
  const { completed, total, percent } = progress;
  const isDone = total > 0 && completed === total;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm">
        <p className="text-foreground">
          {completed} de {total} concluídos
        </p>
        <p className="font-semibold text-primary">{percent}%</p>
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
  );
}
