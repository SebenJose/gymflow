import { useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import type { AdminSubscription, SubscriptionStatusFilter } from '../schemas/subscription-schema';
import { listSubscriptions } from '../services/subscriptions-admin-service';

export type UseSubscriptionsAdminResult = {
  filter: SubscriptionStatusFilter;
  // undefined enquanto não há dados do filtro atual (nunca mostra linhas de outra situação).
  rows: AdminSubscription[] | undefined;
  error: ApiError | undefined;
  isLoading: boolean;
  reload: () => void;
  changeFilter: (next: SubscriptionStatusFilter) => void;
};

type FilteredSubscriptions = {
  filter: SubscriptionStatusFilter;
  items: AdminSubscription[];
};

// O filtro vai junto com os dados: quando o filtro muda, os dados antigos deixam de ser exibidos.
async function loadFiltered(filter: SubscriptionStatusFilter): Promise<FilteredSubscriptions> {
  return { filter, items: await listSubscriptions(filter) };
}

export function useSubscriptionsAdmin(): UseSubscriptionsAdminResult {
  const [filter, setFilter] = useState<SubscriptionStatusFilter>('all');
  const { data, error, isLoading, reload } = useAsync(() => loadFiltered(filter));
  const rows = data?.filter === filter ? data.items : undefined;

  // setFilter e reload no mesmo handler: a tela renderiza o filtro novo e a nova carga juntos.
  const changeFilter = (next: SubscriptionStatusFilter): void => {
    if (next === filter) return;
    setFilter(next);
    reload();
  };

  return { filter, rows, error, isLoading, reload, changeFilter };
}
