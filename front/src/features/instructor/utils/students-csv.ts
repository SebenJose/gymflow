import { toCsv } from '@/lib/csv';
import type { Student } from '../schemas/student-schema';
import { formatLastTrained } from './student-activity';

const HEADER = ['Aluno', 'E-mail', 'Plano', 'Fichas', 'Último treino', 'Treinos (30d)'];

/** CSV dos alunos mostrados (com filtro e busca), na mesma ordem da tabela. */
export function toStudentsCsv(students: readonly Student[], today: string): string {
  const rows = students.map((student) => [
    student.name,
    student.email,
    student.planName ?? 'Sem plano',
    student.workoutCount,
    formatLastTrained(student.lastTrainedAt, today),
    student.recentTrainingDays,
  ]);
  return toCsv(HEADER, rows);
}
