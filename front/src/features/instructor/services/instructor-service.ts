import { api } from '@/lib/api-client';
import { workoutListSchema, type Workout } from '@/features/workouts';
import { studentListSchema, studentSchema, type Student } from '../schemas/student-schema';

const STUDENTS_PATH = '/students';

// Resumo de cada aluno (plano, fichas, treinos recentes), em ordem de nome.
export function listStudents(): Promise<Student[]> {
  return api.get(STUDENTS_PATH, studentListSchema);
}

export function getStudent(studentId: string): Promise<Student> {
  return api.get(`${STUDENTS_PATH}/${encodeURIComponent(studentId)}`, studentSchema);
}

export function listWorkoutsOfStudent(studentId: string): Promise<Workout[]> {
  return api.get('/workouts', workoutListSchema, { studentId });
}

export function deleteWorkout(workoutId: string): Promise<void> {
  return api.delete(`/workouts/${encodeURIComponent(workoutId)}`);
}
