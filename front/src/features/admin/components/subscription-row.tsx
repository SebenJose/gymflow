import { Ban, Pause, Play, Receipt, RefreshCw } from 'lucide-react';
import type { ReactElement } from 'react';
import { ActionMenu, type ActionMenuItem } from '@/components/ui/action-menu';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { SITUATION_VIEW } from '../utils/subscription-situation';
import { toRowView, type SubscriptionRowView } from '../utils/subscription-row-view';

export type RowCallbacks = {
  isBusy: boolean;
  // Abrem uma confirmação: pagamento não se desfaz e suspender tira o acesso do aluno.
  onPay: (subscription: AdminSubscription, invoiceId: string) => void;
  onSuspend: (subscription: AdminSubscription) => void;
  onReactivate: (subscription: AdminSubscription) => void;
  onCancel: (subscription: AdminSubscription) => void;
  onChangePlan: (subscription: AdminSubscription) => void;
};

type SubscriptionRowProps = {
  subscription: AdminSubscription;
  today: string;
  callbacks: RowCallbacks;
};

const CELL = 'px-6 py-3 text-sm whitespace-nowrap tabular-nums';

// No celular, plano, início, vencimento e valor ficam sob o nome; sem mensalidade, só os dois primeiros.
function mobileSummary(planName: string, view: SubscriptionRowView): string {
  const parts = [planName, `desde ${view.since}`];
  if (view.nextInvoice !== undefined) parts.push(view.dueDate, view.amount);
  return parts.join(' · ');
}

// Matrícula cancelada é final: o menu só oferece o que ainda é possível.
function menuItems(
  subscription: AdminSubscription,
  nextInvoiceId: string | undefined,
  { isBusy, onPay, onSuspend, onReactivate, onCancel, onChangePlan }: RowCallbacks,
): ActionMenuItem[] {
  if (subscription.status === 'cancelled') return [];
  const isSuspended = subscription.status === 'suspended';
  return [
    {
      label: 'Registrar pagamento',
      icon: Receipt,
      disabled: isBusy || nextInvoiceId === undefined,
      onSelect: () => {
        if (nextInvoiceId !== undefined) onPay(subscription, nextInvoiceId);
      },
    },
    {
      label: 'Alterar plano',
      icon: RefreshCw,
      disabled: isBusy,
      onSelect: () => onChangePlan(subscription),
    },
    {
      label: isSuspended ? 'Reativar matrícula' : 'Suspender matrícula',
      icon: isSuspended ? Play : Pause,
      disabled: isBusy,
      onSelect: () => (isSuspended ? onReactivate(subscription) : onSuspend(subscription)),
    },
    {
      label: 'Cancelar matrícula',
      icon: Ban,
      tone: 'danger',
      disabled: isBusy,
      onSelect: () => onCancel(subscription),
    },
  ];
}

export function SubscriptionRow({
  subscription,
  today,
  callbacks,
}: SubscriptionRowProps): ReactElement {
  const { student, plan, situation } = subscription;
  const view = toRowView(subscription, today);
  const badge = SITUATION_VIEW[situation];
  const items = menuItems(subscription, view.nextInvoice?.id, callbacks);

  return (
    <tr className="border-t border-border">
      <td className="px-3 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={student.name} size="md" bordered className="max-sm:hidden" />
          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-semibold break-words text-foreground">
              {student.name}
            </span>
            <span className="text-sm break-all text-muted">{student.email}</span>
            <span className="text-xs text-muted xl:hidden">{mobileSummary(plan.name, view)}</span>
          </div>
        </div>
      </td>
      <td className={`hidden xl:table-cell ${CELL} text-foreground`}>{plan.name}</td>
      <td className={`hidden xl:table-cell ${CELL} text-foreground`}>{view.since}</td>
      <td
        className={`hidden xl:table-cell ${CELL} ${view.isLate ? 'text-danger' : 'text-foreground'}`}
      >
        {view.dueDate}
      </td>
      <td className={`hidden xl:table-cell ${CELL} text-foreground`}>{view.amount}</td>
      <td className="px-3 py-3 sm:px-6">
        <Badge tone={badge.tone} dot>
          {badge.label}
        </Badge>
      </td>
      <td className="px-3 py-3 text-right sm:px-6">
        {items.length === 0 ? null : (
          <ActionMenu label={`Ações da matrícula de ${student.name}`} items={items} />
        )}
      </td>
    </tr>
  );
}
