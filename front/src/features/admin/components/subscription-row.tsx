import { ChevronDown } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatDate, initials } from '@/lib/format';
import { useSubscriptionRow } from '../hooks/use-subscription-row';
import type { SubscriptionActions } from '../hooks/use-subscription-actions';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { SUBSCRIPTION_STATUS_VIEW } from '../utils/subscription-status';
import { SubscriptionDetails } from './subscription-details';

const COLUMN_COUNT = 5;

type SubscriptionRowProps = {
  subscription: AdminSubscription;
  today: string;
  pendingAction: string | undefined;
  isBusy: boolean;
  actions: SubscriptionActions;
};

export function SubscriptionRow({
  subscription,
  today,
  pendingAction,
  isBusy,
  actions,
}: SubscriptionRowProps): ReactElement {
  const { student, plan, status } = subscription;
  const { isExpanded, panelId, toggleRef, toggleExpanded, trackedActions } = useSubscriptionRow(
    subscription,
    actions,
  );
  const view = SUBSCRIPTION_STATUS_VIEW[status];
  const period = `${formatDate(subscription.startDate)} – ${formatDate(subscription.endDate)}`;

  return (
    <>
      <tr className="border-t border-border">
        <td className="px-3 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="hidden size-10 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface-2 text-xs font-semibold text-foreground sm:flex"
            >
              {initials(student.name)}
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-sm font-semibold break-words text-foreground">
                {student.name}
              </span>
              <span className="text-sm break-all text-muted">{student.email}</span>
              <span className="text-xs text-muted xl:hidden">{`${plan.name} · ${period}`}</span>
            </div>
          </div>
        </td>
        <td className="hidden px-6 py-3 text-sm text-foreground xl:table-cell">{plan.name}</td>
        <td className="hidden px-6 py-3 text-sm whitespace-nowrap text-foreground tabular-nums xl:table-cell">
          {period}
        </td>
        <td className="px-3 py-3 sm:px-6">
          <Badge tone={view.tone} dot>
            {view.label}
          </Badge>
        </td>
        <td className="px-3 py-3 text-right sm:px-6">
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={isExpanded}
            aria-controls={panelId}
            aria-label={`${isExpanded ? 'Recolher' : 'Ver'} mensalidades de ${student.name}`}
            onClick={toggleExpanded}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>
        </td>
      </tr>
      {isExpanded ? (
        <tr id={panelId} className="border-t border-border bg-section">
          <td colSpan={COLUMN_COUNT} className="p-0">
            <SubscriptionDetails
              subscription={subscription}
              today={today}
              pendingAction={pendingAction}
              isBusy={isBusy}
              actions={trackedActions}
            />
          </td>
        </tr>
      ) : null}
    </>
  );
}
