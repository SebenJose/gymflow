import { z } from 'zod';

// Limites espelham api/src/modules/workouts/dto/workout-constraints.ts. A API valida de novo.
export const COMPLETED_SET_MAX_REPS = 100;
export const COMPLETED_SET_MAX_LOAD_KG = 1000;
export const COMPLETION_NOTES_MAX_LENGTH = 200;

const INTEGER_PATTERN = /^\d+$/;
// Aceita vírgula ou ponto, com até 1 casa decimal: "32,5".
const DECIMAL_PATTERN = /^\d+([.,]\d)?$/;

function toNumber(text: string): number {
  return Number(text.replace(',', '.'));
}

// Campos numéricos ficam como texto: carga vazia (peso corporal) é diferente de 0.
// `done` é a série marcada como feita no painel.
const completedSetFormSchema = z.object({
  done: z.boolean(),
  reps: z
    .string()
    .trim()
    .refine(
      (text) =>
        INTEGER_PATTERN.test(text) &&
        toNumber(text) >= 1 &&
        toNumber(text) <= COMPLETED_SET_MAX_REPS,
      `Repetições: de 1 a ${COMPLETED_SET_MAX_REPS}.`,
    ),
  loadKg: z
    .string()
    .trim()
    .refine(
      (text) =>
        text === '' || (DECIMAL_PATTERN.test(text) && toNumber(text) <= COMPLETED_SET_MAX_LOAD_KG),
      `Carga: de 0 a ${COMPLETED_SET_MAX_LOAD_KG} kg, com até 1 casa decimal.`,
    ),
});

export const completeExerciseFormSchema = z.object({
  sets: z.array(completedSetFormSchema).min(1),
  notes: z
    .string()
    .trim()
    .max(
      COMPLETION_NOTES_MAX_LENGTH,
      `O comentário deve ter no máximo ${COMPLETION_NOTES_MAX_LENGTH} caracteres.`,
    ),
});

export type CompleteExerciseFormValues = z.infer<typeof completeExerciseFormSchema>;
