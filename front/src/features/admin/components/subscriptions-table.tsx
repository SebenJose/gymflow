import type { ReactElement, ReactNode } from 'react';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { SubscriptionRow, type RowCallbacks } from './subscription-row';

const HEAD = 'px-6 py-3 text-left text-xs font-semibold text-muted';
// Sem overflow-hidden no contêiner (cortaria o menu ⋯): os cantos do cabeçalho são arredondados aqui.
const HEAD_ROUNDED = 'first:rounded-tl-2xl last:rounded-tr-2xl';
const DESKTOP_COLUMNS = ['Plano', 'Desde', 'Vencimento', 'Valor'];

type SubscriptionsTableProps = {
  rows: readonly AdminSubscription[];
  today: string;
  callbacks: RowCallbacks;
  footer: ReactNode;
};

// No celular, plano, início, vencimento e valor vão para a linha do aluno: sem rolagem horizontal.
export function SubscriptionsTable({
  rows,
  today,
  callbacks,
  footer,
}: SubscriptionsTableProps): ReactElement {
  return (
    <div className="rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">Matrículas e mensalidades dos alunos</caption>
        <thead>
          <tr>
            <th scope="col" className={`${HEAD} ${HEAD_ROUNDED} bg-section max-sm:px-3`}>
              Aluno
            </th>
            {DESKTOP_COLUMNS.map((column) => (
              <th key={column} scope="col" className={`${HEAD} hidden bg-section xl:table-cell`}>
                {column}
              </th>
            ))}
            <th scope="col" className={`${HEAD} bg-section max-sm:px-3`}>
              Matrícula
            </th>
            <th scope="col" className={`${HEAD_ROUNDED} w-14 bg-section`}>
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((subscription) => (
            <SubscriptionRow
              key={subscription.id}
              subscription={subscription}
              today={today}
              callbacks={callbacks}
            />
          ))}
        </tbody>
      </table>
      <div className="border-t border-border px-3 py-3 sm:px-6">{footer}</div>
    </div>
  );
}
