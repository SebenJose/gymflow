import { useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';
import { toast } from '@/stores/toast-store';
import type { AdminSubscription, SubscriptionStatus } from '../schemas/subscription-schema';
import { changeSubscriptionStatus, payInvoice } from '../services/subscriptions-admin-service';
import { payActionKey, statusActionKey } from '../utils/action-keys';
import { STATUS_CHANGED_TITLE } from '../utils/subscription-status';

const UNEXPECTED_ERROR_MESSAGE = 'Não foi possível concluir a ação. Tente novamente.';
const ERROR_TITLE = 'Não foi possível concluir a ação';
const INVOICE_PAID_TITLE = 'Mensalidade marcada como paga';

export type SubscriptionActions = {
  changeStatus: (subscription: AdminSubscription, status: SubscriptionStatus) => Promise<boolean>;
  payInvoice: (invoiceId: string) => Promise<boolean>;
};

export type UseSubscriptionActionsResult = {
  pendingAction: string | undefined;
  actions: SubscriptionActions;
};

function toErrorMessage(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : UNEXPECTED_ERROR_MESSAGE;
}

// `onChanged` recarrega a lista depois de cada ação, com sucesso ou falha: na falha, a recarga traz o estado real (ex.: 409). Cada resultado indica se a ação foi feita.
export function useSubscriptionActions(onChanged: () => void): UseSubscriptionActionsResult {
  const [pendingAction, setPendingAction] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo clique antes do render não pode disparar outra ação.
  const isInFlight = useRef(false);

  const run = async (
    key: string,
    request: () => Promise<unknown>,
    successTitle: string,
  ): Promise<boolean> => {
    if (isInFlight.current) return false;
    isInFlight.current = true;
    setPendingAction(key);
    try {
      await request();
      toast.success(successTitle);
      onChanged();
      return true;
    } catch (cause: unknown) {
      toast.error(ERROR_TITLE, toErrorMessage(cause));
      // Recarrega também na falha: um 409 pode significar que os dados da tela estão defasados.
      onChanged();
      return false;
    } finally {
      isInFlight.current = false;
      setPendingAction(undefined);
    }
  };

  const changeStatus = (
    subscription: AdminSubscription,
    status: SubscriptionStatus,
  ): Promise<boolean> =>
    run(
      statusActionKey(subscription.id, status),
      () => changeSubscriptionStatus(subscription.id, status),
      STATUS_CHANGED_TITLE[status],
    );

  const payInvoiceAction = (invoiceId: string): Promise<boolean> =>
    run(payActionKey(invoiceId), () => payInvoice(invoiceId), INVOICE_PAID_TITLE);

  return {
    pendingAction,
    actions: { changeStatus, payInvoice: payInvoiceAction },
  };
}
