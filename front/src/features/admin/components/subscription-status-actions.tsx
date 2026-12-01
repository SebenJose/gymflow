import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { AdminSubscription, SubscriptionStatus } from '../schemas/subscription-schema';
import { statusActionKey } from '../utils/action-keys';
import { CancelSubscriptionDialog } from './cancel-subscription-dialog';

// Detalhe da API já vai no toast; o diálogo só diz que a matrícula continua ativa e pode tentar de novo.
const CANCEL_ERROR_MESSAGE = 'Não foi possível cancelar a matrícula. Tente novamente.';

type SubscriptionStatusActionsProps = {
  subscription: AdminSubscription;
  pendingAction: string | undefined;
  isBusy: boolean;
  onChangeStatus: (status: SubscriptionStatus) => Promise<boolean>;
};

// Matrícula cancelada é final: não oferece mais ações de situação.
export function SubscriptionStatusActions({
  subscription,
  pendingAction,
  isBusy,
  onChangeStatus,
}: SubscriptionStatusActionsProps): ReactElement | null {
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelError, setCancelError] = useState<string | undefined>(undefined);

  if (subscription.status === 'cancelled') return null;

  const isSuspended = subscription.status === 'suspended';
  const toggleStatus: SubscriptionStatus = isSuspended ? 'active' : 'suspended';
  const isToggling = pendingAction === statusActionKey(subscription.id, toggleStatus);
  const cancelKey = statusActionKey(subscription.id, 'cancelled');
  const isCancelling = pendingAction === cancelKey;

  const handleCancelOpen = (): void => {
    setCancelError(undefined);
    setIsCancelOpen(true);
  };

  // O diálogo só fecha com a matrícula cancelada; em falha continua aberto com o erro.
  const handleCancelConfirm = async (): Promise<void> => {
    setCancelError(undefined);
    const cancelled = await onChangeStatus('cancelled');
    if (cancelled) {
      setIsCancelOpen(false);
    } else {
      setCancelError(CANCEL_ERROR_MESSAGE);
    }
  };

  const handleCancelClose = (): void => {
    if (!isCancelling) setIsCancelOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="secondary"
        isLoading={isToggling}
        disabled={isBusy && !isToggling}
        onClick={() => void onChangeStatus(toggleStatus)}
      >
        {isSuspended ? 'Reativar matrícula' : 'Suspender matrícula'}
      </Button>
      <Button variant="danger" disabled={isBusy} onClick={handleCancelOpen}>
        Cancelar matrícula
      </Button>
      <CancelSubscriptionDialog
        open={isCancelOpen}
        studentName={subscription.student.name}
        submission={{
          isPending: isCancelling,
          error: cancelError,
          submit: handleCancelConfirm,
        }}
        onClose={handleCancelClose}
      />
    </div>
  );
}
