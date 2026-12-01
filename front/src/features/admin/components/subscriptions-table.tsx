import type { ReactElement } from 'react';
import type { SubscriptionActions } from '../hooks/use-subscription-actions';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { SubscriptionRow } from './subscription-row';

type SubscriptionsTableProps = {
  rows: readonly AdminSubscription[];
  today: string;
  pendingAction: string | undefined;
  isBusy: boolean;
  actions: SubscriptionActions;
};

// Contêiner próprio (e não Card) para a tabela encostar nas bordas; sem rolagem horizontal no celular, por isso plano e vigência ficam na linha do aluno.
export function SubscriptionsTable({
  rows,
  today,
  pendingAction,
  isBusy,
  actions,
}: SubscriptionsTableProps): ReactElement {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">Matrículas e mensalidades dos alunos</caption>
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
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted xl:table-cell"
            >
              Plano
            </th>
            <th
              scope="col"
              className="hidden px-6 py-3 text-left text-xs font-semibold text-muted xl:table-cell"
            >
              Vigência
            </th>
            <th
              scope="col"
              className="px-3 py-3 text-left text-xs font-semibold text-muted sm:px-6"
            >
              Situação
            </th>
            <th scope="col" className="w-14 px-3 py-3 sm:px-6">
              <span className="sr-only">Mensalidades</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((subscription) => (
            <SubscriptionRow
              key={subscription.id}
              subscription={subscription}
              today={today}
              pendingAction={pendingAction}
              isBusy={isBusy}
              actions={actions}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
