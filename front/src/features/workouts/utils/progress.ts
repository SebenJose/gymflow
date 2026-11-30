import type { Completion, Exercise } from '../schemas/workout-schema';

const PERCENT_SCALE = 100;

export type ProgressSummary = {
  completed: number;
  total: number;
  percent: number;
};

// IDs dos exercícios concluídos hoje. Exercise ids são únicos, então não precisa filtrar por ficha.
export function getCompletedExerciseIds(completions: readonly Completion[]): ReadonlySet<string> {
  const ids = new Set<string>();
  for (const completion of completions) {
    if (completion.exerciseId !== null) ids.add(completion.exerciseId);
  }
  return ids;
}

export function getWorkoutProgress(
  exercises: readonly Exercise[],
  isCompleted: (exerciseId: string) => boolean,
): ProgressSummary {
  const total = exercises.length;
  const completed = exercises.filter((exercise) => isCompleted(exercise.id)).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * PERCENT_SCALE);
  return { completed, total, percent };
}
