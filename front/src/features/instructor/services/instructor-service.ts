import { z } from 'zod';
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

// Todas as fichas do aluno, na nova ordem (a primeira vira o Treino A); devolve a lista ordenada.
export function reorderStudentWorkouts(
  studentId: string,
  workoutIds: readonly string[],
): Promise<Workout[]> {
  return api.put('/workouts/order', workoutListSchema, { studentId, workoutIds });
}

// Só confirma que a API respondeu com o usuário; a página recarrega o resumo do aluno.
const updatedUserSchema = z.object({ id: z.string() });

/** Meta mensal de treinos do aluno; `null` remove a meta. */
export async function updateStudentWorkoutGoal(
  studentId: string,
  monthlyWorkoutGoal: number | null,
): Promise<void> {
  await api.patch(`/users/${encodeURIComponent(studentId)}/workout-goal`, updatedUserSchema, {
    monthlyWorkoutGoal,
  });
}
