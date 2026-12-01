'use client';

import { IdCard } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { getAcademyToday } from '@/features/workouts';
import { useListFocus } from '../hooks/use-list-focus';
import { useSubscriptionActions } from '../hooks/use-subscription-actions';
import { useSubscriptionsAdmin } from '../hooks/use-subscriptions-admin';
import { StatusFilter } from './status-filter';
import { SubscriptionsSkeleton } from './subscriptions-skeleton';
import { SubscriptionsTable } from './subscriptions-table';

// Matrículas e mensalidades do admin. Esqueleto só sem dados: em recarga a tabela continua visível.
export function SubscriptionsScreen(): ReactElement {
  const list = useSubscriptionsAdmin();
  const { pendingAction, actions: rawActions } = useSubscriptionActions(list.reload);
  const { listRef, actions } = useListFocus(rawActions, list.rows, list.error);
  // Enquanto uma ação ou recarga está em andamento, os dados podem estar defasados: nada pode ser repetido.
  const isBusy = pendingAction !== undefined || list.isLoading;
  const today = getAcademyToday();

  let body: ReactElement;
  if (list.error !== undefined) {
    body = (
      <Card>
        <ErrorState message="Não foi possível carregar as matrículas" onRetry={list.reload} />
      </Card>
    );
  } else if (list.rows === undefined) {
    body = <SubscriptionsSkeleton />;
  } else if (list.rows.length === 0) {
    body = (
      <Card>
        <EmptyState
          icon={IdCard}
          title="Nenhuma matrícula"
          description={
            list.filter === 'all'
              ? 'Ainda não há matrículas cadastradas na academia.'
              : 'Nenhuma matrícula com esta situação.'
          }
        />
      </Card>
    );
  } else {
    body = (
      <SubscriptionsTable
        rows={list.rows}
        today={today}
        pendingAction={pendingAction}
        isBusy={isBusy}
        actions={actions}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <StatusFilter value={list.filter} onChange={list.changeFilter} />
      <div
        ref={listRef}
        role="region"
        aria-label="Lista de matrículas"
        tabIndex={-1}
        className="flex flex-col"
      >
        {body}
      </div>
    </div>
  );
}
