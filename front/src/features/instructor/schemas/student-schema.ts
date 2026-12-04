import { z } from 'zod';

// Espelha StudentOverviewResponseDto da API (GET /students).
export const studentSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  isActive: z.boolean(),
  // `YYYY-MM-DD`.
  birthDate: z.string().nullable(),
  monthlyWorkoutGoal: z.number().int().nullable(),
  planName: z.string().nullable(),
  subscriptionStatus: z.enum(['active', 'suspended', 'cancelled']).nullable(),
  workoutCount: z.number(),
  workoutsUpdatedAt: z.string().nullable(),
  lastTrainedAt: z.string().nullable(),
  // Dias distintos com treino nos últimos 30 dias, contando hoje.
  recentTrainingDays: z.number(),
});

export const studentListSchema = z.array(studentSchema);

// Id vindo da URL: fora do formato UUID a API responde 400, então a tela trata antes de consultar.
export const studentIdSchema = z.guid();

export type Student = z.infer<typeof studentSchema>;

// Resposta de uma alteração no usuário (ex.: meta mensal): só confirma que a API devolveu o usuário.
export const updatedUserSchema = z.object({ id: z.string() });
