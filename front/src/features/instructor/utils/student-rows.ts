import type { Workout } from '@/features/workouts';
import type { Student } from '../schemas/student-schema';

export type StudentRow = {
  student: Student;
  workoutCount: number;
};

// Conta as fichas de cada aluno a partir da lista completa de fichas (uma chamada, agrupada por student.id).
export function buildStudentRows(
  students: readonly Student[],
  workouts: readonly Workout[],
): StudentRow[] {
  const countByStudentId = new Map<string, number>();
  for (const workout of workouts) {
    const current = countByStudentId.get(workout.student.id) ?? 0;
    countByStudentId.set(workout.student.id, current + 1);
  }
  return students.map((student) => ({
    student,
    workoutCount: countByStudentId.get(student.id) ?? 0,
  }));
}

// Busca simples por nome ou e-mail, sem diferenciar maiúsculas nem espaços nas pontas.
export function filterStudentRows(rows: readonly StudentRow[], query: string): StudentRow[] {
  const term = query.trim().toLocaleLowerCase('pt-BR');
  if (term === '') return [...rows];
  return rows.filter(({ student }) =>
    [student.name, student.email].some((field) => field.toLocaleLowerCase('pt-BR').includes(term)),
  );
}
