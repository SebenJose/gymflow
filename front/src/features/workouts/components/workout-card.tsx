import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import type { Workout } from '../schemas/workout-schema';
import { formatLastDone } from '../utils/day-labels';
import type { WorkoutHistory } from '../utils/workout-history';
import { formatWorkoutTitle } from '../utils/workout-goal';
import { ExerciseTags } from './exercise-tags';
import { ProgressBar } from './progress-bar';
import { WorkoutStatusBadge } from './workout-status-badge';

type WorkoutCardProps = {
  workout: Workout;
  letter: string;
  history: WorkoutHistory;
  today: string;
};

export function WorkoutCard({ workout, letter, history, today }: WorkoutCardProps): ReactElement {
  const exerciseCount = workout.exercises.length;
  const isInProgress = history.status === 'in-progress';
  const subtitle = `${exerciseCount} ${exerciseCount === 1 ? 'exercício' : 'exercícios'} · último: ${formatLastDone(history.lastDoneOn, today)}`;

  return (
    <Card className="h-full transition-colors hover:border-border-strong">
      <Link
        href={`/treinos/${workout.id}`}
        className="flex h-full flex-col gap-5 rounded-lg focus-visible:ring-2 focus-visible:ring-primary"
      >
        {/* No celular o selo desce para baixo do título, alinhado ao texto, para não espremê-lo. */}
        <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
          <span
            aria-hidden="true"
            className={cn(
              'flex size-[52px] shrink-0 items-center justify-center rounded-xl text-xl font-semibold',
              isInProgress ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground',
            )}
          >
            {letter}
          </span>
          <div className="flex min-w-0 flex-1 basis-[calc(100%-68px)] flex-col gap-1 sm:basis-0">
            <h2 className="text-lg font-semibold text-foreground">{formatWorkoutTitle(workout)}</h2>
            <p className="text-sm text-muted">{subtitle}</p>
          </div>
          <div className="ml-[68px] sm:ml-0">
            <WorkoutStatusBadge status={history.status} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ProgressBar
            value={history.completed}
            max={Math.max(history.total, 1)}
            label={`Exercícios concluídos na última vez em ${workout.name}`}
            className="flex-1"
            tone={history.status === 'done' ? 'success' : 'primary'}
          />
          <span className="shrink-0 text-sm text-muted tabular-nums">
            {history.completed}/{history.total}
          </span>
        </div>
        <ExerciseTags exercises={workout.exercises} />
      </Link>
    </Card>
  );
}
