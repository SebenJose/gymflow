import {
  getCompletedExerciseIds,
  type Exercise,
  getWorkoutProgress,
  type Completion,
  type Workout,
} from '@/features/workouts';

export type TodayWorkout = {
  workout: Workout;
  completed: number;
  total: number;
  percent: number;
  // Há um treino desta ficha em aberto (em andamento ou pausado).
  isInProgress: boolean;
  // Primeiro exercício ainda não concluído hoje; undefined quando a ficha foi toda feita.
  nextExercise: Exercise | undefined;
};

// A ficha do treino em aberto; sem ele, a primeira com algum exercício concluído hoje; sem
// nenhuma, a primeira da lista.
export function pickTodayWorkout(
  workouts: readonly Workout[],
  todayCompletions: readonly Completion[],
  openWorkoutId: string | null,
): TodayWorkout | undefined {
  const completedIds = getCompletedExerciseIds(todayCompletions);
  const isCompleted = (exerciseId: string): boolean => completedIds.has(exerciseId);
  const summaries = workouts.map((workout) => ({
    workout,
    progress: getWorkoutProgress(workout.exercises, isCompleted),
  }));
  const chosen =
    summaries.find(({ workout }) => workout.id === openWorkoutId) ??
    summaries.find(({ progress }) => progress.completed > 0) ??
    summaries.at(0);
  if (chosen === undefined) return undefined;
  return {
    workout: chosen.workout,
    completed: chosen.progress.completed,
    total: chosen.progress.total,
    percent: chosen.progress.percent,
    isInProgress: chosen.workout.id === openWorkoutId,
    nextExercise: chosen.workout.exercises.find((exercise) => !isCompleted(exercise.id)),
  };
}

/** "Continuar treino" depois de começar (treino aberto ou exercício feito hoje); senão "Começar treino". */
export function workoutActionLabel(summary: TodayWorkout): string {
  return summary.isInProgress || summary.completed > 0 ? 'Continuar treino' : 'Começar treino';
}
