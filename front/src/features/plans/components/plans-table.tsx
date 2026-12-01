import type { ReactElement } from 'react';
import type { Plan } from '../schemas/plan-schema';
import { PlanRow } from './plan-row';

type PlansTableProps = {
  plans: readonly Plan[];
  togglingIds: ReadonlySet<string>;
  onEdit: (plan: Plan) => void;
  onToggle: (plan: Plan) => void;
  onDelete: (plan: Plan) => void;
};

// Contêiner próprio (e não Card) para a tabela encostar nas bordas.
export function PlansTable({
  plans,
  togglingIds,
  onEdit,
  onToggle,
  onDelete,
}: PlansTableProps): ReactElement {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">Planos cadastrados</caption>
        <thead className="bg-section">
          <tr>
            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-muted sm:px-6"
            >
              Plano
            </th>
            <th
              scope="col"
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted lg:table-cell"
            >
              Mensalidade
            </th>
            <th
              scope="col"
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted lg:table-cell"
            >
              Duração
            </th>
            <th
              scope="col"
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted lg:table-cell"
            >
              Situação
            </th>
            <th scope="col" className="px-3 py-3 sm:px-6">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {plans.map((plan) => (
            <PlanRow
              key={plan.id}
              plan={plan}
              isToggling={togglingIds.has(plan.id)}
              onEdit={onEdit}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
