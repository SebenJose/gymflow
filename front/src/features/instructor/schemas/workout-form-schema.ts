import { z } from 'zod';
import { workoutGoalSchema } from '@/features/workouts';

// Limites espelham api/src/modules/workouts/dto/workout-constraints.ts. A API valida de novo;
// aqui o erro aparece no campo certo, antes do envio.
export const WORKOUT_NAME_MAX_LENGTH = 80;
export const WORKOUT_NOTES_MAX_LENGTH = 500;
export const WORKOUT_MAX_EXERCISES = 30;
export const WORKOUT_FOCUS_MAX_LENGTH = 80;
export const WORKOUT_MIN_WEEKLY_FREQUENCY = 1;
export const WORKOUT_MAX_WEEKLY_FREQUENCY = 7;
export const EXERCISE_NAME_MAX_LENGTH = 80;
export const EXERCISE_NOTES_MAX_LENGTH = 200;
export const EXERCISE_MAX_SETS = 20;
export const EXERCISE_MAX_REPS = 100;
export const EXERCISE_MAX_LOAD_KG = 1000;
export const EXERCISE_MAX_REST_SECONDS = 600;

const INTEGER_PATTERN = /^\d+$/;
// Aceita vírgula ou ponto: quem digita "12,5" não deve ser reprovado.
const DECIMAL_PATTERN = /^\d+([.,]\d)?$/;

function isIntegerBetween(text: string, min: number, max: number): boolean {
  if (!INTEGER_PATTERN.test(text)) return false;
  const value = Number(text);
  return value >= min && value <= max;
}

function isDecimalBetween(text: string, min: number, max: number): boolean {
  if (!DECIMAL_PATTERN.test(text)) return false;
  const value = Number(text.replace(',', '.'));
  return value >= min && value <= max;
}

// Campos numéricos ficam como texto no formulário: campo vazio precisa ser diferente de 0.
function requiredInteger(
  min: number,
  max: number,
  emptyMessage: string,
  invalidMessage: string,
): z.ZodString {
  return z
    .string()
    .trim()
    .min(1, emptyMessage)
    .refine((text) => isIntegerBetween(text, min, max), invalidMessage);
}

function optionalInteger(min: number, max: number, invalidMessage: string): z.ZodString {
  return z
    .string()
    .trim()
    .refine((text) => text === '' || isIntegerBetween(text, min, max), invalidMessage);
}

function optionalDecimal(min: number, max: number, invalidMessage: string): z.ZodString {
  return z
    .string()
    .trim()
    .refine((text) => text === '' || isDecimalBetween(text, min, max), invalidMessage);
}

export const exerciseFormSchema = z.object({
  // Id da API: ausente em exercício ainda não salvo.
  exerciseId: z.string().optional(),
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome do exercício.')
    .max(
      EXERCISE_NAME_MAX_LENGTH,
      `O nome do exercício deve ter no máximo ${EXERCISE_NAME_MAX_LENGTH} caracteres.`,
    ),
  sets: requiredInteger(
    1,
    EXERCISE_MAX_SETS,
    'Informe o número de séries (mínimo 1).',
    `Séries: use um número inteiro de 1 a ${EXERCISE_MAX_SETS}.`,
  ),
  reps: requiredInteger(
    1,
    EXERCISE_MAX_REPS,
    'Informe o número de repetições (mínimo 1).',
    `Repetições: use um número inteiro de 1 a ${EXERCISE_MAX_REPS}.`,
  ),
  loadKg: optionalDecimal(
    0,
    EXERCISE_MAX_LOAD_KG,
    `Carga: use um valor de 0 a ${EXERCISE_MAX_LOAD_KG} kg, com até 1 casa decimal.`,
  ),
  restSeconds: optionalInteger(
    0,
    EXERCISE_MAX_REST_SECONDS,
    `Descanso: use um número inteiro de segundos, de 0 a ${EXERCISE_MAX_REST_SECONDS}.`,
  ),
  notes: z
    .string()
    .trim()
    .max(
      EXERCISE_NOTES_MAX_LENGTH,
      `A observação deve ter no máximo ${EXERCISE_NOTES_MAX_LENGTH} caracteres.`,
    ),
});

export const workoutFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome da ficha.')
    .max(
      WORKOUT_NAME_MAX_LENGTH,
      `O nome da ficha deve ter no máximo ${WORKOUT_NAME_MAX_LENGTH} caracteres.`,
    ),
  notes: z
    .string()
    .trim()
    .max(
      WORKOUT_NOTES_MAX_LENGTH,
      `A observação deve ter no máximo ${WORKOUT_NOTES_MAX_LENGTH} caracteres.`,
    ),
  focus: z
    .string()
    .trim()
    .max(
      WORKOUT_FOCUS_MAX_LENGTH,
      `O foco deve ter no máximo ${WORKOUT_FOCUS_MAX_LENGTH} caracteres.`,
    ),
  // Vazio no select significa "não definido".
  goal: z.union([z.literal(''), workoutGoalSchema]),
  weeklyFrequency: optionalInteger(
    WORKOUT_MIN_WEEKLY_FREQUENCY,
    WORKOUT_MAX_WEEKLY_FREQUENCY,
    `Frequência: escolha de ${WORKOUT_MIN_WEEKLY_FREQUENCY} a ${WORKOUT_MAX_WEEKLY_FREQUENCY} vezes por semana.`,
  ),
  exercises: z
    .array(exerciseFormSchema)
    .min(1, 'Adicione pelo menos 1 exercício.')
    .max(WORKOUT_MAX_EXERCISES, `A ficha pode ter no máximo ${WORKOUT_MAX_EXERCISES} exercícios.`),
});

export type ExerciseFormValues = z.infer<typeof exerciseFormSchema>;
export type WorkoutFormValues = z.infer<typeof workoutFormSchema>;
