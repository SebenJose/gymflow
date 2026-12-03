import type { Exercise, Workout, WorkoutGoal } from '@/features/workouts';
import type { ExerciseFormValues, WorkoutFormValues } from '../schemas/workout-form-schema';

// Formato que a API recebe (DTOs de criação e edição). Opcional vazio vai como null, nunca como 0.
export type ExercisePayload = {
  name: string;
  sets: number;
  reps: number;
  loadKg: number | null;
  restSeconds: number | null;
  notes: string | null;
};

export type WorkoutPayload = {
  name: string;
  notes: string | null;
  focus: string | null;
  goal: WorkoutGoal | null;
  weeklyFrequency: number | null;
};

function toOptionalText(text: string): string | null {
  return text === '' ? null : text;
}

// Texto vazio vira null. O schema já validou o formato, então o Number aqui é seguro.
function toOptionalNumber(text: string): number | null {
  const trimmed = text.trim();
  return trimmed === '' ? null : Number(trimmed.replace(',', '.'));
}

export function toWorkoutPayload(values: WorkoutFormValues): WorkoutPayload {
  return {
    name: values.name,
    notes: toOptionalText(values.notes),
    focus: toOptionalText(values.focus),
    goal: values.goal === '' ? null : values.goal,
    weeklyFrequency: toOptionalNumber(values.weeklyFrequency),
  };
}

export function workoutToPayload(workout: Workout): WorkoutPayload {
  return {
    name: workout.name,
    notes: workout.notes,
    focus: workout.focus,
    goal: workout.goal,
    weeklyFrequency: workout.weeklyFrequency,
  };
}

export function toExercisePayload(row: ExerciseFormValues): ExercisePayload {
  return {
    name: row.name,
    sets: Number(row.sets),
    reps: Number(row.reps),
    loadKg: toOptionalNumber(row.loadKg),
    restSeconds: toOptionalNumber(row.restSeconds),
    notes: toOptionalText(row.notes),
  };
}

export function exerciseToPayload(exercise: Exercise): ExercisePayload {
  return {
    name: exercise.name,
    sets: exercise.sets,
    reps: exercise.reps,
    loadKg: exercise.loadKg,
    restSeconds: exercise.restSeconds,
    notes: exercise.notes,
  };
}

// Mesmo formato de digitação brasileiro (12,5), já que o campo aceita vírgula.
function formatLoad(value: number | null): string {
  return value === null ? '' : String(value).replace('.', ',');
}

function formatOptional(value: number | null): string {
  return value === null ? '' : String(value);
}

export function createEmptyExercise(): ExerciseFormValues {
  return {
    exerciseId: undefined,
    name: '',
    sets: '',
    reps: '',
    loadKg: '',
    restSeconds: '',
    notes: '',
  };
}

function exerciseToFormValues(exercise: Exercise): ExerciseFormValues {
  return {
    exerciseId: exercise.id,
    name: exercise.name,
    sets: String(exercise.sets),
    reps: String(exercise.reps),
    loadKg: formatLoad(exercise.loadKg),
    restSeconds: formatOptional(exercise.restSeconds),
    notes: exercise.notes ?? '',
  };
}

// Sem ficha (criação) o formulário começa com um exercício em branco: a ficha exige pelo menos 1.
export function toDefaultValues(workout: Workout | undefined): WorkoutFormValues {
  if (workout === undefined) {
    return {
      name: '',
      notes: '',
      focus: '',
      goal: '',
      weeklyFrequency: '',
      exercises: [createEmptyExercise()],
    };
  }
  return {
    name: workout.name,
    notes: workout.notes ?? '',
    focus: workout.focus ?? '',
    goal: workout.goal ?? '',
    weeklyFrequency: formatOptional(workout.weeklyFrequency),
    exercises: workout.exercises.map(exerciseToFormValues),
  };
}
