'use client';

import { useState } from 'react';
import type { Submission } from '@/lib/submission';
import type { AdminSubscription } from '../schemas/subscription-schema';
import type { SubscriptionActions } from './use-subscription-actions';

// Situações que tiram o acesso do aluno e por isso pedem confirmação.
export type ConfirmedStatus = 'suspended' | 'cancelled';

export type StatusConfirmationTarget = {
  subscription: AdminSubscription;
  status: ConfirmedStatus;
};

// Detalhe da API já vai no toast; o diálogo só diz que nada mudou e que dá para tentar de novo.
const ERROR_MESSAGES: Record<ConfirmedStatus, string> = {
  suspended: 'Não foi possível suspender a matrícula. Tente novamente.',
  cancelled: 'Não foi possível cancelar a matrícula. Tente novamente.',
};

export type UseStatusConfirmationResult = {
  target: StatusConfirmationTarget | undefined;
  submission: Submission;
  request: (subscription: AdminSubscription, status: ConfirmedStatus) => void;
  close: () => void;
};

// Diálogo de suspender ou cancelar: só fecha com a ação feita; em falha continua aberto com o erro.
export function useStatusConfirmation(
  actions: SubscriptionActions,
  isRunning: (target: StatusConfirmationTarget) => boolean,
): UseStatusConfirmationResult {
  const [target, setTarget] = useState<StatusConfirmationTarget | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const isPending = target !== undefined && isRunning(target);

  const confirm = async (): Promise<void> => {
    if (target === undefined) return;
    setError(undefined);
    const changed = await actions.changeStatus(target.subscription, target.status);
    if (changed) {
      setTarget(undefined);
    } else {
      setError(ERROR_MESSAGES[target.status]);
    }
  };

  return {
    target,
    submission: { isPending, error, submit: confirm },
    request: (subscription, status) => {
      setError(undefined);
      setTarget({ subscription, status });
    },
    close: () => {
      if (!isPending) setTarget(undefined);
    },
  };
}
