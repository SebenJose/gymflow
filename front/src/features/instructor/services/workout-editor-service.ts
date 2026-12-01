import { api } from '@/lib/api-client';
import { exerciseSchema, workoutSchema, type Exercise, type Workout } from '@/features/workouts';
import type { ExercisePayload, WorkoutPayload } from '../utils/workout-payload';

export type CreateWorkoutBody = WorkoutPayload & {
  studentId: string;
  exercises: ExercisePayload[];
};

export function createWorkout(body: CreateWorkoutBody): Promise<Workout> {
  return api.post('/workouts', workoutSchema, body);
}

export function updateWorkout(workoutId: string, body: WorkoutPayload): Promise<Workout> {
  return api.patch(`/workouts/${encodeURIComponent(workoutId)}`, workoutSchema, body);
}

// A API põe o exercício no fim da ficha; a posição não é enviada.
export function addExercise(workoutId: string, body: ExercisePayload): Promise<Exercise> {
  return api.post(`/workouts/${encodeURIComponent(workoutId)}/exercises`, exerciseSchema, body);
}

export function updateExercise(
  workoutId: string,
  exerciseId: string,
  body: ExercisePayload,
): Promise<Exercise> {
  return api.patch(
    `/workouts/${encodeURIComponent(workoutId)}/exercises/${encodeURIComponent(exerciseId)}`,
    exerciseSchema,
    body,
  );
}

export function removeExercise(workoutId: string, exerciseId: string): Promise<void> {
  return api.delete(
    `/workouts/${encodeURIComponent(workoutId)}/exercises/${encodeURIComponent(exerciseId)}`,
  );
}
