import { z } from 'zod';

// Limites espelham api/src/modules/users/dto/user-constraints.ts. A API valida de novo.
export const MONTHLY_GOAL_MIN = 1;
export const MONTHLY_GOAL_MAX = 31;
const GOAL_MESSAGE = `Informe um número inteiro de ${MONTHLY_GOAL_MIN} a ${MONTHLY_GOAL_MAX}.`;

// Texto no campo: vazio é diferente de 0, e o input numérico entrega string.
export const workoutGoalFormSchema = z.object({
  goal: z
    .string()
    .trim()
    .refine((text) => {
      const value = Number(text);
      return (
        /^\d+$/.test(text) &&
        Number.isInteger(value) &&
        value >= MONTHLY_GOAL_MIN &&
        value <= MONTHLY_GOAL_MAX
      );
    }, GOAL_MESSAGE),
});

export type WorkoutGoalFormValues = z.infer<typeof workoutGoalFormSchema>;
