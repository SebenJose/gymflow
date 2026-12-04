import type { ReactElement } from 'react';
import type { Unit } from '../schemas/unit-schema';
import { UnitRow } from './unit-row';

type UnitsTableProps = {
  units: readonly Unit[];
  selectedId: string | undefined;
  onEdit: (unit: Unit) => void;
  onDelete: (unit: Unit) => void;
};

// Como em plans-table: colunas pela largura da tabela (container query), que encolhe com o painel aberto.
export function UnitsTable({ units, selectedId, onEdit, onDelete }: UnitsTableProps): ReactElement {
  return (
    <div className="@container overflow-hidden rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">Unidades cadastradas</caption>
        <thead className="bg-section">
          <tr>
            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-muted sm:px-6"
            >
              Unidade
            </th>
            <th
              scope="col"
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted @2xl:table-cell"
            >
              Situação
            </th>
            <th scope="col" className="px-3 py-3 sm:px-6">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {units.map((unit) => (
            <UnitRow
              key={unit.id}
              unit={unit}
              isSelected={unit.id === selectedId}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
