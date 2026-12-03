'use client';

import { Download, Plus } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { getAcademyToday } from '@/lib/academy-time';
import { useListFocus } from '../hooks/use-list-focus';
import { usePlanChange } from '../hooks/use-plan-change';
import { usePlanOptions } from '../hooks/use-plan-options';
import { useSubscriptionActions } from '../hooks/use-subscription-actions';
import { useRegisterPayment } from '../hooks/use-register-payment';
import { useSubscriptionCancel } from '../hooks/use-subscription-cancel';
import { useSubscriptionsAdmin } from '../hooks/use-subscriptions-admin';
import { useSubscriptionsExport } from '../hooks/use-subscriptions-export';
import { statusActionKey } from '../utils/action-keys';
import { CancelSubscriptionDialog } from './cancel-subscription-dialog';
import { ChangePlanDialog } from './change-plan-dialog';
import { RegisterPaymentDialog } from './register-payment-dialog';
import type { RowCallbacks } from './subscription-row';
import { SubscriptionsList } from './subscriptions-list';
import { SubscriptionsSummary } from './subscriptions-summary';
import { SubscriptionsToolbar } from './subscriptions-toolbar';

// Tela 15: cartões do topo, filtros, lista paginada e exportação. Cada ação recarrega lista e cartões.
export function SubscriptionsScreen(): ReactElement {
  const list = useSubscriptionsAdmin();
  const plans = usePlanOptions();
  const exporter = useSubscriptionsExport(list.query);
  const { pendingAction, actions: rawActions } = useSubscriptionActions(list.reload);
  const { listRef, actions } = useListFocus(rawActions, list.rows, list.error);
  const cancel = useSubscriptionCancel(
    actions,
    (subscription) => pendingAction === statusActionKey(subscription.id, 'cancelled'),
  );
  const planChange = usePlanChange(list.reload);
  const payment = useRegisterPayment(list.reload);
  // Enquanto uma ação ou recarga está em andamento, os dados podem estar defasados: nada pode ser repetido.
  const callbacks: RowCallbacks = {
    isBusy: pendingAction !== undefined || list.isLoading,
    onPay: (invoiceId) => void actions.payInvoice(invoiceId),
    onToggleSuspension: (subscription) =>
      void actions.changeStatus(
        subscription,
        subscription.status === 'suspended' ? 'active' : 'suspended',
      ),
    onCancel: cancel.request,
    onChangePlan: planChange.request,
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Matrículas e mensalidades"
        subtitle="Situação das matrículas e pagamentos dos alunos."
        actions={
          <>
            <Button
              variant="secondary"
              isLoading={exporter.isExporting}
              onClick={() => void exporter.exportCsv()}
            >
              <Download aria-hidden="true" className="size-4" />
              Exportar CSV
            </Button>
            <Button onClick={payment.open}>
              <Plus aria-hidden="true" className="size-4" />
              Registrar pagamento
            </Button>
          </>
        }
      />
      <SubscriptionsSummary summary={list.summary} hasFailed={list.summaryError !== undefined} />
      <SubscriptionsToolbar
        query={list.query}
        searchInput={list.searchInput}
        plans={plans}
        onSearch={list.changeSearch}
        onSituation={list.changeSituation}
        onPlan={list.changePlan}
      />
      <div ref={listRef} role="region" aria-label="Lista de matrículas" tabIndex={-1}>
        <SubscriptionsList list={list} today={getAcademyToday()} callbacks={callbacks} />
      </div>
      <CancelSubscriptionDialog
        open={cancel.target !== undefined}
        studentName={cancel.target?.student.name ?? ''}
        submission={cancel.submission}
        onClose={cancel.close}
      />
      <ChangePlanDialog
        subscription={planChange.target}
        plans={plans}
        form={planChange.form}
        submission={planChange.submission}
        onClose={planChange.close}
      />
      <RegisterPaymentDialog payment={payment} />
    </div>
  );
}
