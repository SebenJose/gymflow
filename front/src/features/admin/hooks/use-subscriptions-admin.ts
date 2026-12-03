'use client';

import { useEffect, useRef, useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import type {
  AdminSubscription,
  SituationFilter,
  SubscriptionPage,
  SubscriptionQuery,
  SubscriptionSummary,
} from '../schemas/subscription-schema';
import {
  getSubscriptionSummary,
  searchSubscriptions,
} from '../services/subscriptions-admin-service';

export const PAGE_SIZE = 20;
// Espera a pessoa parar de digitar antes de buscar.
const SEARCH_DELAY_MS = 300;
const INITIAL_QUERY: SubscriptionQuery = { search: '', situation: 'all', planId: undefined };

type LoadedPage = { key: string; result: SubscriptionPage };

export type UseSubscriptionsAdminResult = {
  query: SubscriptionQuery;
  searchInput: string;
  page: number;
  // undefined enquanto não há dados do filtro e da página atuais (nunca mostra linhas de outro filtro).
  result: SubscriptionPage | undefined;
  rows: AdminSubscription[] | undefined;
  summary: SubscriptionSummary | undefined;
  summaryError: ApiError | undefined;
  error: ApiError | undefined;
  isLoading: boolean;
  reload: () => void;
  changeSearch: (text: string) => void;
  changeSituation: (situation: SituationFilter) => void;
  changePlan: (planId: string | undefined) => void;
  changePage: (page: number) => void;
};

const keyOf = (query: SubscriptionQuery, page: number): string => JSON.stringify([query, page]);

async function loadPage(query: SubscriptionQuery, page: number): Promise<LoadedPage> {
  return { key: keyOf(query, page), result: await searchSubscriptions(query, page, PAGE_SIZE) };
}

// Filtros, página e cartões do topo da tela de matrículas. Todo filtro novo volta à página 1.
export function useSubscriptionsAdmin(): UseSubscriptionsAdminResult {
  const [query, setQuery] = useState<SubscriptionQuery>(INITIAL_QUERY);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const list = useAsync(() => loadPage(query, page));
  const summary = useAsync(() => getSubscriptionSummary(query.planId));
  // A busca adiada lê o filtro mais recente, não o do momento em que a tecla foi digitada.
  const queryRef = useRef(query);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    queryRef.current = query;
  });
  useEffect(() => () => clearTimeout(searchTimer.current), []);

  // Estado e recarga no mesmo handler: a tela renderiza o filtro novo e a nova carga juntos.
  const apply = (next: SubscriptionQuery, nextPage: number): void => {
    const planChanged = next.planId !== queryRef.current.planId;
    queryRef.current = next;
    setQuery(next);
    setPage(nextPage);
    list.reload();
    if (planChanged) summary.reload();
  };

  const changeSearch = (text: string): void => {
    setSearchInput(text);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      const search = text.trim();
      if (search !== queryRef.current.search) apply({ ...queryRef.current, search }, 1);
    }, SEARCH_DELAY_MS);
  };

  const result = list.data?.key === keyOf(query, page) ? list.data.result : undefined;

  return {
    query,
    searchInput,
    page,
    result,
    rows: result?.items,
    summary: summary.data,
    summaryError: summary.error,
    error: list.error,
    isLoading: list.isLoading,
    reload: () => {
      list.reload();
      summary.reload();
    },
    changeSearch,
    changeSituation: (situation) => apply({ ...query, situation }, 1),
    changePlan: (planId) => apply({ ...query, planId }, 1),
    changePage: (next) => apply(query, next),
  };
}
