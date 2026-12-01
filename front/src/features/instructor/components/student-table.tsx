import type { ReactElement } from 'react';
import type { StudentRow as StudentRowData } from '../utils/student-rows';
import { StudentRow } from './student-row';

type StudentTableProps = {
  rows: readonly StudentRowData[];
};

// Contêiner próprio (e não Card) para a tabela encostar nas bordas; a coluna do aluno trunca o texto em vez de criar rolagem horizontal.
export function StudentTable({ rows }: StudentTableProps): ReactElement {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">Alunos acompanhados</caption>
        <thead className="bg-section">
          <tr>
            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-muted sm:px-6"
            >
              Aluno
            </th>
            <th
              scope="col"
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted sm:table-cell"
            >
              Fichas
            </th>
            <th scope="col" className="px-3 py-3 sm:px-6">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <StudentRow key={row.student.id} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
