import type { ReactElement } from 'react';
import type { Plan } from '../schemas/plan-schema';
import { subscribersLabel } from '../utils/plan-subscribers';
import { PlanRow } from './plan-row';

const COLUMN_CLASSES =
  'hidden px-6 py-3 text-left text-xs font-semibold text-muted @2xl:table-cell';

type PlansTableProps = {
  plans: readonly Plan[];
  subscriberCounts: ReadonlyMap<string, number> | undefined;
  selectedId: string | undefined;
  onEdit: (plan: Plan) => void;
  onDelete: (plan: Plan) => void;
};

// Contêiner próprio (e não Card) para a tabela encostar nas bordas. As colunas seguem a largura
// da tabela (container query), que encolhe quando o painel de edição abre ao lado.
export function PlansTable({
  plans,
  subscriberCounts,
  selectedId,
  onEdit,
  onDelete,
}: PlansTableProps): ReactElement {
  return (
    <div className="@container overflow-hidden rounded-2xl border border-border bg-surface">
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
            <th scope="col" className={COLUMN_CLASSES}>
              Preço
            </th>
            <th scope="col" className={COLUMN_CLASSES}>
              Assinantes
            </th>
            <th scope="col" className={COLUMN_CLASSES}>
              Status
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
              subscribers={subscribersLabel(subscriberCounts, plan.id)}
              isSelected={plan.id === selectedId}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
