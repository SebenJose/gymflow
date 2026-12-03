import type { Student } from '../schemas/student-schema';
import { formatLastTrained } from './student-activity';

const HEADER = ['Aluno', 'E-mail', 'Plano', 'Fichas', 'Último treino', 'Treinos (30d)'];
// Ponto e vírgula: é o separador que o Excel em português abre sem configurar nada.
const SEPARATOR = ';';
const NEEDS_QUOTES = /[";\n\r]/;

function cell(value: string | number): string {
  const text = String(value);
  return NEEDS_QUOTES.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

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
  return [HEADER, ...rows].map((row) => row.map(cell).join(SEPARATOR)).join('\r\n');
}
