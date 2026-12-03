import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/link-button';
import { ProgressBar } from '@/features/workouts';
import type { TodayWorkout } from '../utils/today-workout';

type TodayWorkoutSummaryProps = {
  summary: TodayWorkout;
};

export function TodayWorkoutSummary({ summary }: TodayWorkoutSummaryProps): ReactElement {
  const { workout, completed, total, percent, isInProgress } = summary;
  const hasStarted = isInProgress || completed > 0;
  const exerciseCount = workout.exercises.length;
  const exerciseLabel = `${exerciseCount} ${exerciseCount === 1 ? 'exercício' : 'exercícios'}`;
  const instructorNote =
    workout.instructor === null ? '' : ` · montado por ${workout.instructor.name}`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold tracking-wide text-muted uppercase">
            Treino de hoje
          </span>
          {isInProgress ? (
            <Badge tone="primary" dot>
              Em andamento
            </Badge>
          ) : null}
        </div>
        <h2 className="text-xl font-semibold text-foreground">{workout.name}</h2>
        <p className="text-sm text-muted">{`${exerciseLabel}${instructorNote}`}</p>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-foreground">{`${completed} de ${total} concluídos`}</span>
          <span className="font-semibold text-primary tabular-nums">{`${percent}%`}</span>
        </div>
        <ProgressBar
          value={completed}
          max={Math.max(total, 1)}
          label={`Concluídos hoje em ${workout.name}`}
        />
      </div>
      <div>
        <LinkButton href={`/treinos/${workout.id}`} variant="primary">
          {hasStarted ? 'Continuar treino' : 'Começar treino'}
        </LinkButton>
      </div>
    </div>
  );
}
