import { z } from 'zod';

// Espelha os DTOs de resposta da API (api/src/modules/workouts/dto). Datas chegam como string ISO.

const personSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const exerciseSchema = z.object({
  id: z.string(),
  position: z.number(),
  name: z.string(),
  sets: z.number(),
  reps: z.number(),
  loadKg: z.number().nullable(),
  restSeconds: z.number().nullable(),
  notes: z.string().nullable(),
});

// Espelha o enum `workout_goal` da API.
export const workoutGoalSchema = z.enum([
  'hypertrophy',
  'strength',
  'weight_loss',
  'endurance',
  'conditioning',
]);

export const workoutSchema = z.object({
  id: z.string(),
  name: z.string(),
  notes: z.string().nullable(),
  focus: z.string().nullable(),
  goal: workoutGoalSchema.nullable(),
  weeklyFrequency: z.number().int().nullable(),
  student: personSchema,
  instructor: personSchema.nullable(),
  exercises: z.array(exerciseSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const completedSetSchema = z.object({
  setNumber: z.number().int(),
  reps: z.number().int(),
  loadKg: z.number().nullable(),
});

export const completionSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  workoutId: z.string().nullable(),
  exerciseId: z.string().nullable(),
  workoutName: z.string(),
  exerciseName: z.string(),
  sets: z.number(),
  reps: z.number(),
  loadKg: z.number().nullable(),
  // O que o aluno fez, série a série; o prescrito fica em `sets`, `reps` e `loadKg`.
  completedSets: z.array(completedSetSchema),
  notes: z.string().nullable(),
  completedOn: z.string(),
  completedAt: z.string(),
});

export const workoutListSchema = z.array(workoutSchema);
export const completionListSchema = z.array(completionSchema);

export type Exercise = z.infer<typeof exerciseSchema>;
export type Workout = z.infer<typeof workoutSchema>;
export type WorkoutGoal = z.infer<typeof workoutGoalSchema>;
export type Completion = z.infer<typeof completionSchema>;
