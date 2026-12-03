import type { ReactElement } from 'react';
import type { Workout } from '../schemas/workout-schema';
import { WorkoutCard } from './workout-card';

type WorkoutListProps = {
  workouts: readonly Workout[];
  completedIds: ReadonlySet<string>;
};

export function WorkoutList({ workouts, completedIds }: WorkoutListProps): ReactElement {
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {workouts.map((workout) => (
        <li key={workout.id}>
          <WorkoutCard workout={workout} completedIds={completedIds} />
        </li>
      ))}
    </ul>
  );
}
