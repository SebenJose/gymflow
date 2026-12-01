import type { ReactElement } from 'react';
import type { SubscriptionActions } from '../hooks/use-subscription-actions';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { InvoiceList } from './invoice-list';
import { SubscriptionStatusActions } from './subscription-status-actions';

type SubscriptionDetailsProps = {
  subscription: AdminSubscription;
  today: string;
  pendingAction: string | undefined;
  isBusy: boolean;
  actions: SubscriptionActions;
};

export function SubscriptionDetails({
  subscription,
  today,
  pendingAction,
  isBusy,
  actions,
}: SubscriptionDetailsProps): ReactElement {
  return (
    <div className="flex flex-col gap-5 p-3 sm:p-6">
      <SubscriptionStatusActions
        subscription={subscription}
        pendingAction={pendingAction}
        isBusy={isBusy}
        onChangeStatus={(status) => actions.changeStatus(subscription, status)}
      />
      <InvoiceList
        invoices={subscription.invoices}
        today={today}
        pendingAction={pendingAction}
        isBusy={isBusy}
        onPay={actions.payInvoice}
      />
    </div>
  );
}
