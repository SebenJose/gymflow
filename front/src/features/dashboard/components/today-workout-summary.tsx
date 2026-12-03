import { ListChecks, User } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/features/workouts';
import { workoutActionLabel, type TodayWorkout } from '../utils/today-workout';
import { NextExercisePanel } from './next-exercise-panel';

type TodayWorkoutSummaryProps = {
  summary: TodayWorkout;
};

export function TodayWorkoutSummary({ summary }: TodayWorkoutSummaryProps): ReactElement {
  const { workout, completed, total, percent, isInProgress, nextExercise } = summary;
  const exerciseCount = workout.exercises.length;

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_320px] md:items-center">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold tracking-wide text-primary uppercase">
              Treino de hoje
            </span>
            {isInProgress ? (
              <Badge tone="primary" dot>
                Em andamento
              </Badge>
            ) : null}
          </div>
          <h2 className="text-[26px] leading-tight font-semibold tracking-[-0.6px] text-foreground">
            {workout.name}
          </h2>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <ListChecks aria-hidden="true" className="size-4" />
              {`${exerciseCount} ${exerciseCount === 1 ? 'exercício' : 'exercícios'}`}
            </li>
            {workout.instructor === null ? null : (
              <li className="flex items-center gap-2">
                <User aria-hidden="true" className="size-4" />
                {`Montado por ${workout.instructor.name}`}
              </li>
            )}
          </ul>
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
      </div>
      <NextExercisePanel
        exercise={nextExercise}
        href={`/treinos/${workout.id}`}
        actionLabel={workoutActionLabel(summary)}
      />
    </div>
  );
}
