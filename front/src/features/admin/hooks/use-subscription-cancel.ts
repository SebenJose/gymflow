'use client';

import { useState } from 'react';
import type { Submission } from '@/lib/submission';
import type { AdminSubscription } from '../schemas/subscription-schema';
import type { SubscriptionActions } from './use-subscription-actions';

// Detalhe da API já vai no toast; o diálogo só diz que a matrícula continua ativa e pode tentar de novo.
const CANCEL_ERROR_MESSAGE = 'Não foi possível cancelar a matrícula. Tente novamente.';

export type UseSubscriptionCancelResult = {
  target: AdminSubscription | undefined;
  submission: Submission;
  request: (subscription: AdminSubscription) => void;
  close: () => void;
};

// Diálogo de cancelamento: só fecha com a matrícula cancelada; em falha continua aberto com o erro.
export function useSubscriptionCancel(
  actions: SubscriptionActions,
  isCancelling: (subscription: AdminSubscription) => boolean,
): UseSubscriptionCancelResult {
  const [target, setTarget] = useState<AdminSubscription | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const isPending = target !== undefined && isCancelling(target);

  const confirm = async (): Promise<void> => {
    if (target === undefined) return;
    setError(undefined);
    const cancelled = await actions.changeStatus(target, 'cancelled');
    if (cancelled) {
      setTarget(undefined);
    } else {
      setError(CANCEL_ERROR_MESSAGE);
    }
  };

  return {
    target,
    submission: { isPending, error, submit: confirm },
    request: (subscription) => {
      setError(undefined);
      setTarget(subscription);
    },
    close: () => {
      if (!isPending) setTarget(undefined);
    },
  };
}
