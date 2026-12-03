import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import type { Workout } from '../schemas/workout-schema';
import { getWorkoutProgress } from '../utils/progress';
import { ProgressBar } from './progress-bar';
import { formatWorkoutTitle } from '../utils/workout-goal';

type WorkoutCardProps = {
  workout: Workout;
  completedIds: ReadonlySet<string>;
};

export function WorkoutCard({ workout, completedIds }: WorkoutCardProps): ReactElement {
  const exerciseCount = workout.exercises.length;
  const progress = getWorkoutProgress(workout.exercises, (id) => completedIds.has(id));
  const subtitle = [
    `${exerciseCount} ${exerciseCount === 1 ? 'exercício' : 'exercícios'}`,
    workout.instructor === null ? null : `instrutor ${workout.instructor.name}`,
  ]
    .filter((part) => part !== null)
    .join(' · ');

  return (
    <Card className="transition-colors hover:border-border-strong">
      <Link
        href={`/treinos/${workout.id}`}
        className="flex flex-col gap-4 rounded-lg focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-foreground">{formatWorkoutTitle(workout)}</h2>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <ProgressBar
            value={progress.completed}
            max={Math.max(progress.total, 1)}
            label={`Concluídos hoje em ${workout.name}`}
            className="flex-1"
          />
          <span className="shrink-0 text-sm text-muted tabular-nums">
            {progress.completed}/{progress.total} hoje
          </span>
        </div>
      </Link>
    </Card>
  );
}
