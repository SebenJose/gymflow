import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { AdminSubscription, SubscriptionStatus } from '../schemas/subscription-schema';
import { statusActionKey } from '../utils/action-keys';
import { CancelSubscriptionDialog } from './cancel-subscription-dialog';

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

  if (subscription.status === 'cancelled') return null;

  const isSuspended = subscription.status === 'suspended';
  const toggleStatus: SubscriptionStatus = isSuspended ? 'active' : 'suspended';
  const isToggling = pendingAction === statusActionKey(subscription.id, toggleStatus);
  const cancelKey = statusActionKey(subscription.id, 'cancelled');
  const isCancelling = pendingAction === cancelKey;

  const handleCancelConfirm = async (): Promise<void> => {
    await onChangeStatus('cancelled');
    setIsCancelOpen(false);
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
      <Button variant="danger" disabled={isBusy} onClick={() => setIsCancelOpen(true)}>
        Cancelar matrícula
      </Button>
      <CancelSubscriptionDialog
        open={isCancelOpen}
        studentName={subscription.student.name}
        isSubmitting={isCancelling}
        onClose={handleCancelClose}
        onConfirm={handleCancelConfirm}
      />
    </div>
  );
}
