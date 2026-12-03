import type { ReactElement } from 'react';
import type { Student } from '../schemas/student-schema';
import { StudentRow } from './student-row';

type StudentTableProps = {
  students: readonly Student[];
  today: string;
};

const HEADER_CELL = 'px-6 py-3 text-left text-xs font-semibold whitespace-nowrap text-muted';
// Colunas de apoio somem em telas menores; nome e ação ficam sempre.
const OPTIONAL_COLUMNS = [
  { label: 'Plano', visibleFrom: 'lg:table-cell' },
  { label: 'Fichas', visibleFrom: 'sm:table-cell' },
  { label: 'Último treino', visibleFrom: 'md:table-cell' },
  { label: 'Frequência (30d)', visibleFrom: 'lg:table-cell' },
] as const;

// A coluna do aluno trunca o texto em vez de criar rolagem horizontal.
export function StudentTable({ students, today }: StudentTableProps): ReactElement {
  return (
    <table className="w-full table-auto border-collapse">
      <caption className="sr-only">Alunos acompanhados</caption>
      <thead className="bg-section">
        <tr>
          <th scope="col" className="px-3 py-3 text-left text-xs font-semibold text-muted sm:px-6">
            Aluno
          </th>
          {OPTIONAL_COLUMNS.map((column) => (
            <th
              key={column.label}
              scope="col"
              className={`hidden ${column.visibleFrom} ${HEADER_CELL}`}
            >
              {column.label}
            </th>
          ))}
          <th scope="col" className="px-3 py-3 sm:px-6">
            <span className="sr-only">Ações</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {students.map((student) => (
          <StudentRow key={student.id} student={student} today={today} />
        ))}
      </tbody>
    </table>
  );
}
