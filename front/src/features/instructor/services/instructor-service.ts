import { api } from '@/lib/api-client';
import { workoutListSchema, type Workout } from '@/features/workouts';
import { studentListSchema, type Student } from '../schemas/student-schema';

export function listStudents(): Promise<Student[]> {
  return api.get('/users', studentListSchema, { role: 'student', isActive: true });
}

// Usada pela lista de alunos para contar fichas de todos de uma vez (uma chamada só).
export function listAllWorkouts(): Promise<Workout[]> {
  return api.get('/workouts', workoutListSchema);
}

export function listWorkoutsOfStudent(studentId: string): Promise<Workout[]> {
  return api.get('/workouts', workoutListSchema, { studentId });
}

export function deleteWorkout(workoutId: string): Promise<void> {
  return api.delete(`/workouts/${encodeURIComponent(workoutId)}`);
}
