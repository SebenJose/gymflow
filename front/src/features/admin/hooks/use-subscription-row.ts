import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import type { SubscriptionActions } from './use-subscription-actions';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { isFocusLost } from '../utils/focus-loss';

export type UseSubscriptionRowResult = {
  isExpanded: boolean;
  panelId: string;
  toggleRef: RefObject<HTMLButtonElement | null>;
  toggleExpanded: () => void;
  // Mesmas ações, mas marcam a linha para devolver o foco quando a recarga chegar.
  trackedActions: SubscriptionActions;
};

// Estado da linha expansível e foco: ação concluída pode remover o botão que tinha o foco.
export function useSubscriptionRow(
  subscription: AdminSubscription,
  actions: SubscriptionActions,
): UseSubscriptionRowResult {
  const [isExpanded, setIsExpanded] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);

  // Roda quando a recarga entrega a matrícula atualizada; só mexe no foco se ele tiver sumido ou estiver num diálogo que já saiu.
  useEffect(() => {
    if (!restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    if (isFocusLost()) toggleRef.current?.focus();
  }, [subscription]);

  const trackedActions: SubscriptionActions = {
    changeStatus: async (target, status) => {
      const changed = await actions.changeStatus(target, status);
      restoreFocusRef.current = true;
      return changed;
    },
    payInvoice: async (invoiceId) => {
      const paid = await actions.payInvoice(invoiceId);
      restoreFocusRef.current = true;
      return paid;
    },
  };

  return {
    isExpanded,
    panelId,
    toggleRef,
    toggleExpanded: () => setIsExpanded((current) => !current),
    trackedActions,
  };
}
