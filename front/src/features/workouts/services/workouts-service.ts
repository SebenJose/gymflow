import { api } from '@/lib/api-client';
import { workoutListSchema, workoutSchema, type Workout } from '../schemas/workout-schema';

export function listMyWorkouts(): Promise<Workout[]> {
  return api.get('/workouts/me', workoutListSchema);
}

// Ficha de outro aluno (ou inexistente) responde 404; quem chama trata o ApiError.
export function getWorkout(workoutId: string): Promise<Workout> {
  return api.get(`/workouts/${encodeURIComponent(workoutId)}`, workoutSchema);
}
