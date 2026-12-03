import type { Student } from '../schemas/student-schema';
import { hasStaleWorkouts, isInactive } from './student-activity';

export type StudentFilter = 'all' | 'stale' | 'inactive';

export const STUDENT_FILTERS: readonly { value: StudentFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'stale', label: 'Ficha desatualizada' },
  { value: 'inactive', label: 'Sem treinar há 7+ dias' },
];

export function matchesFilter(student: Student, filter: StudentFilter, today: string): boolean {
  if (filter === 'stale') return hasStaleWorkouts(student, today);
  if (filter === 'inactive') return isInactive(student, today);
  return true;
}

export function countByFilter(
  students: readonly Student[],
  today: string,
): Record<StudentFilter, number> {
  const count = (filter: StudentFilter): number =>
    students.filter((student) => matchesFilter(student, filter, today)).length;
  return { all: students.length, stale: count('stale'), inactive: count('inactive') };
}

// Busca simples por nome ou e-mail, sem diferenciar maiúsculas nem espaços nas pontas.
export function matchesQuery(student: Student, query: string): boolean {
  const term = query.trim().toLocaleLowerCase('pt-BR');
  if (term === '') return true;
  return [student.name, student.email].some((field) =>
    field.toLocaleLowerCase('pt-BR').includes(term),
  );
}
