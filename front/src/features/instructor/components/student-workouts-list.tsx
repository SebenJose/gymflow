import { Dumbbell } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import type { Workout } from '@/features/workouts';
import { WorkoutListItem } from './workout-list-item';

type StudentWorkoutsListProps = {
  workouts: readonly Workout[];
  onDelete: (workout: Workout) => void;
};

export function StudentWorkoutsList({
  workouts,
  onDelete,
}: StudentWorkoutsListProps): ReactElement {
  if (workouts.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Dumbbell}
          title="Nenhuma ficha"
          description="Este aluno ainda não tem fichas. Monte a primeira para começar."
        />
      </Card>
    );
  }

  return (
    <section aria-label="Fichas do aluno">
      <ol className="flex flex-col gap-3">
        {workouts.map((workout) => (
          <WorkoutListItem key={workout.id} workout={workout} onDelete={onDelete} />
        ))}
      </ol>
    </section>
  );
}
