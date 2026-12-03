import type { Completion, Workout } from '../schemas/workout-schema';

export type WorkoutStatus = 'in-progress' | 'done' | 'incomplete' | 'not-started';

export type WorkoutHistory = {
  // Último dia com algum exercício desta ficha concluído; undefined se nunca foi feita.
  lastDoneOn: string | undefined;
  // Exercícios da ficha atual concluídos naquele último dia.
  completed: number;
  total: number;
  status: WorkoutStatus;
};

const FIRST_LETTER_CODE = 'A'.charCodeAt(0);

/** "A" para a primeira ficha da lista, "B" para a segunda… */
export function workoutLetter(index: number): string {
  return String.fromCharCode(FIRST_LETTER_CODE + index);
}

/**
 * Situação da ficha pela última vez em que foi feita: em andamento (treino aberto ou feita só em
 * parte hoje), concluída (todos os exercícios no último dia), incompleta (parte, num dia anterior)
 * ou não iniciada (nunca feita).
 */
export function summarizeWorkoutHistory(
  workout: Workout,
  completions: readonly Completion[],
  today: string,
  openWorkoutId: string | null,
): WorkoutHistory {
  const own = completions.filter((completion) => completion.workoutId === workout.id);
  const lastDoneOn = own.reduce<string | undefined>(
    (latest, completion) =>
      latest === undefined || completion.completedOn > latest ? completion.completedOn : latest,
    undefined,
  );
  const doneThatDay = new Set(
    own
      .filter((completion) => completion.completedOn === lastDoneOn)
      .map((completion) => completion.exerciseId),
  );
  const total = workout.exercises.length;
  const completed = workout.exercises.filter((exercise) => doneThatDay.has(exercise.id)).length;

  const isOpen = workout.id === openWorkoutId;
  const status = statusOf({ isOpen, lastDoneOn, today, completed, total });
  return { lastDoneOn, completed, total, status };
}

type StatusInput = {
  isOpen: boolean;
  lastDoneOn: string | undefined;
  today: string;
  completed: number;
  total: number;
};

function statusOf({ isOpen, lastDoneOn, today, completed, total }: StatusInput): WorkoutStatus {
  if (isOpen) return 'in-progress';
  if (lastDoneOn === undefined) return 'not-started';
  if (total > 0 && completed >= total) return 'done';
  return lastDoneOn === today ? 'in-progress' : 'incomplete';
}
