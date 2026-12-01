import { useEffect, useRef, type RefObject } from 'react';
import type { ApiError } from '@/lib/api-error';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { isFocusLost } from '../utils/focus-loss';
import type { SubscriptionActions } from './use-subscription-actions';

export type UseListFocusResult = {
  listRef: RefObject<HTMLDivElement | null>;
  actions: SubscriptionActions;
};

// A linha pode sair da lista (ou ser a última) e não existir mais para receber o foco.
// Este hook fica montado acima dela e leva o foco ao contêiner da lista nesse caso.
export function useListFocus(
  rawActions: SubscriptionActions,
  rows: readonly AdminSubscription[] | undefined,
  error: ApiError | undefined,
): UseListFocusResult {
  const listRef = useRef<HTMLDivElement>(null);
  const focusPendingRef = useRef(false);

  const actions: SubscriptionActions = {
    changeStatus: async (subscription, status) => {
      const changed = await rawActions.changeStatus(subscription, status);
      focusPendingRef.current = true;
      return changed;
    },
    payInvoice: async (invoiceId) => {
      const paid = await rawActions.payInvoice(invoiceId);
      focusPendingRef.current = true;
      return paid;
    },
  };

  // Roda quando a recarga chega; a linha (filha) já teve a chance de devolver o foco ao seu botão.
  useEffect(() => {
    if (!focusPendingRef.current) return;
    focusPendingRef.current = false;
    if (isFocusLost()) listRef.current?.focus();
  }, [rows, error]);

  return { listRef, actions };
}
