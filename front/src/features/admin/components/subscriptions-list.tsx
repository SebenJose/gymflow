import { IdCard } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Pagination } from '@/components/ui/pagination';
import type { UseSubscriptionsAdminResult } from '../hooks/use-subscriptions-admin';
import { PAGE_SIZE } from '../hooks/use-subscriptions-admin';
import type { RowCallbacks } from './subscription-row';
import { SubscriptionsSkeleton } from './subscriptions-skeleton';
import { SubscriptionsTable } from './subscriptions-table';

type SubscriptionsListProps = {
  list: UseSubscriptionsAdminResult;
  today: string;
  callbacks: RowCallbacks;
};

const hasFilter = ({ query }: UseSubscriptionsAdminResult): boolean =>
  query.search !== '' || query.situation !== 'all' || query.planId !== undefined;

// Esqueleto só sem dados do filtro atual: em recarga a tabela continua visível.
export function SubscriptionsList({
  list,
  today,
  callbacks,
}: SubscriptionsListProps): ReactElement {
  if (list.error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar as matrículas" onRetry={list.reload} />
      </Card>
    );
  }
  if (list.result === undefined) return <SubscriptionsSkeleton />;
  if (list.result.items.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={IdCard}
          title="Nenhuma matrícula"
          description={
            hasFilter(list)
              ? 'Nenhuma matrícula encontrada com estes filtros.'
              : 'Ainda não há matrículas cadastradas na academia.'
          }
        />
      </Card>
    );
  }
  return (
    <SubscriptionsTable
      rows={list.result.items}
      today={today}
      callbacks={callbacks}
      footer={
        <Pagination
          page={list.page}
          pageSize={PAGE_SIZE}
          total={list.result.total}
          shown={list.result.items.length}
          isDisabled={list.isLoading}
          onChange={list.changePage}
        />
      }
    />
  );
}
