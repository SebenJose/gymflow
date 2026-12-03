import type { ReactElement } from 'react';
import type { Completion, Workout } from '../schemas/workout-schema';
import { summarizeWorkoutHistory, workoutLetter } from '../utils/workout-history';
import { WorkoutCard } from './workout-card';

type WorkoutListProps = {
  workouts: readonly Workout[];
  completions: readonly Completion[];
  today: string;
  openWorkoutId: string | null;
};

export function WorkoutList({
  workouts,
  completions,
  today,
  openWorkoutId,
}: WorkoutListProps): ReactElement {
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {workouts.map((workout, index) => (
        <li key={workout.id}>
          <WorkoutCard
            workout={workout}
            letter={workoutLetter(index)}
            history={summarizeWorkoutHistory(workout, completions, today, openWorkoutId)}
            today={today}
          />
        </li>
      ))}
    </ul>
  );
}
