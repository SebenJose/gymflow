import { z } from 'zod';

export const sessionStatusSchema = z.enum(['active', 'paused', 'finished']);

// Sessão de treino: início, pausas e fim. `durationSeconds` só vem depois de finalizada.
export const sessionSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  workoutId: z.string().nullable(),
  workoutName: z.string(),
  status: sessionStatusSchema,
  startedAt: z.string(),
  pausedAt: z.string().nullable(),
  pausedSeconds: z.number().int(),
  finishedAt: z.string().nullable(),
  durationSeconds: z.number().int().nullable(),
});

export const sessionListSchema = z.array(sessionSchema);

export type SessionStatus = z.infer<typeof sessionStatusSchema>;
export type Session = z.infer<typeof sessionSchema>;
