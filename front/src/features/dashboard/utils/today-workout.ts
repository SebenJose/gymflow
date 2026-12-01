import {
  getCompletedExerciseIds,
  getWorkoutProgress,
  type Completion,
  type Workout,
} from '@/features/workouts';

export type TodayWorkout = {
  workout: Workout;
  completed: number;
  total: number;
  percent: number;
};

// Primeira ficha com algum exercício concluído hoje; sem nenhuma, a primeira da lista.
export function pickTodayWorkout(
  workouts: readonly Workout[],
  todayCompletions: readonly Completion[],
): TodayWorkout | undefined {
  const completedIds = getCompletedExerciseIds(todayCompletions);
  const isCompleted = (exerciseId: string): boolean => completedIds.has(exerciseId);
  const summaries = workouts.map((workout) => ({
    workout,
    progress: getWorkoutProgress(workout.exercises, isCompleted),
  }));
  const chosen = summaries.find(({ progress }) => progress.completed > 0) ?? summaries.at(0);
  if (chosen === undefined) return undefined;
  return {
    workout: chosen.workout,
    completed: chosen.progress.completed,
    total: chosen.progress.total,
    percent: chosen.progress.percent,
  };
}
