import type { ReactElement } from 'react';
import { useAcademyToday } from '@/features/workouts';
import type { UsePlansScreenResult } from '../hooks/use-plans-screen';
import type { Plan } from '../schemas/plan-schema';
import { accessUntilIfCancelled } from '../utils/plan-change';
import { CancelPlanDialog } from './cancel-plan-dialog';
import { ChangePlanDialog } from './change-plan-dialog';
import { CurrentSubscription } from './current-subscription';
import { PlanGrid } from './plan-grid';
import { SubscribeDialog } from './subscribe-dialog';

const SUSPENDED_NOTICE =
  'Sua matrícula está suspensa. Para trocar ou cancelar o plano, fale com a recepção.';

type PlansContentProps = {
  screen: UsePlansScreenResult;
  plans: readonly Plan[];
};

// Plano atual (ou o cancelado que ainda dá acesso), cartões dos planos e os diálogos.
export function PlansContent({ screen, plans }: PlansContentProps): ReactElement {
  const today = useAcademyToday();
  const { openSubscription, endingSubscription, isLoading } = screen.subscriptions;
  const shown = openSubscription ?? endingSubscription;
  const isActive = openSubscription?.status === 'active';
  const isSuspended = openSubscription?.status === 'suspended';

  return (
    <div className="flex flex-col gap-8">
      {shown === undefined ? null : (
        <div className="flex flex-col gap-4">
          <CurrentSubscription
            subscription={shown}
            focusRef={screen.currentPlanRef}
            onCancel={isActive ? screen.cancellation.open : undefined}
          />
          {isSuspended ? <p className="text-sm text-muted">{SUSPENDED_NOTICE}</p> : null}
        </div>
      )}
      <PlanGrid
        plans={plans}
        current={
          openSubscription === undefined
            ? undefined
            : { planId: openSubscription.plan.id, priceCents: openSubscription.monthlyPriceCents }
        }
        // A ação depende da situação atual: durante uma recarga ela ainda é incerta.
        isDisabled={isLoading || isSuspended}
        onSelect={screen.selectPlan}
      />
      <SubscribeDialog
        open={screen.subscribe.isDialogOpen}
        needsCpf={screen.needsCpf}
        plan={screen.subscribe.plan}
        isSubmitting={screen.subscribe.isSubmitting}
        onClose={screen.subscribe.close}
        onConfirm={screen.subscribe.confirm}
      />
      <ChangePlanDialog change={screen.change} />
      {openSubscription === undefined || today === null ? null : (
        <CancelPlanDialog
          cancellation={screen.cancellation}
          planName={openSubscription.plan.name}
          accessUntil={accessUntilIfCancelled(openSubscription, today)}
        />
      )}
    </div>
  );
}
