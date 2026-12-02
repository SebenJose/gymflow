import type { ReactElement } from 'react';
import type { GymClass } from '../schemas/class-schema';
import { StaffClassRow } from './staff-class-row';

type StaffClassTableProps = {
  classes: readonly GymClass[];
  onEdit: (gymClass: GymClass) => void;
  onDelete: (gymClass: GymClass) => void;
  onRoster: (gymClass: GymClass) => void;
};

const HEADER_CLASSES = 'px-6 py-3 text-left text-xs font-semibold text-muted';

// Contêiner próprio (e não Card) para a tabela encostar nas bordas.
export function StaffClassTable({
  classes,
  onEdit,
  onDelete,
  onRoster,
}: StaffClassTableProps): ReactElement {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">Aulas coletivas cadastradas</caption>
        <thead className="bg-section">
          <tr>
            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-muted sm:px-6"
            >
              Aula
            </th>
            <th scope="col" className={`hidden lg:table-cell ${HEADER_CLASSES}`}>
              Data e hora
            </th>
            <th scope="col" className={`hidden lg:table-cell ${HEADER_CLASSES}`}>
              Instrutor
            </th>
            <th scope="col" className={`hidden lg:table-cell ${HEADER_CLASSES}`}>
              Ocupação
            </th>
            <th scope="col" className="px-3 py-3 sm:px-6">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {classes.map((gymClass) => (
            <StaffClassRow
              key={gymClass.id}
              gymClass={gymClass}
              onEdit={onEdit}
              onDelete={onDelete}
              onRoster={onRoster}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
