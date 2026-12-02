'use client';

import { CreditCard } from 'lucide-react';
import { useEffect, useRef, type ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useMySubscriptions, usePlans } from '../hooks/use-plans';
import { useSubscribe } from '../hooks/use-subscribe';
import { CurrentSubscription } from './current-subscription';
import { PlanGrid } from './plan-grid';
import { PlanGridSkeleton } from './plan-grid-skeleton';
import { SubscribeDialog } from './subscribe-dialog';

const OPEN_SUBSCRIPTION_NOTICE =
  'Você já tem uma matrícula em aberto. Para mudar de plano, fale com a gestão da sua unidade.';

// Junta planos e matrículas; a página só compõe este componente.
export function PlansScreen(): ReactElement {
  const plans = usePlans();
  const mySubscriptions = useMySubscriptions();
  const { openSubscription } = mySubscriptions;
  const hasOpenSubscription = openSubscription !== undefined;
  const currentPlanRef = useRef<HTMLDivElement>(null);
  // Marcado ao contratar; o foco só vai para "Plano atual" quando a matrícula aparecer na recarga.
  const isFocusPending = useRef(false);
  const subscribe = useSubscribe(() => {
    isFocusPending.current = true;
    mySubscriptions.reload();
  });
  const error = plans.error ?? mySubscriptions.error;

  useEffect(() => {
    if (!isFocusPending.current || !hasOpenSubscription) return;
    isFocusPending.current = false;
    currentPlanRef.current?.focus();
  }, [hasOpenSubscription]);

  const retry = (): void => {
    plans.reload();
    mySubscriptions.reload();
  };

  if (error) {
    return (
      <Card>
        <ErrorState onRetry={retry} />
      </Card>
    );
  }
  // Esqueleto só sem dados: após uma recarga os dados antigos continuam, então a tela não pisca.
  if (plans.data === undefined || mySubscriptions.data === undefined) {
    return <PlanGridSkeleton />;
  }

  // Contratar exige saber a situação atual: durante uma recarga ela ainda é incerta.
  const canContract = !mySubscriptions.isLoading && openSubscription === undefined;

  return (
    <div className="flex flex-col gap-8">
      {openSubscription ? (
        <div className="flex flex-col gap-4">
          <CurrentSubscription subscription={openSubscription} focusRef={currentPlanRef} />
          <p className="text-sm text-muted">{OPEN_SUBSCRIPTION_NOTICE}</p>
        </div>
      ) : null}
      {plans.data.length === 0 ? (
        <Card>
          <EmptyState
            icon={CreditCard}
            title="Nenhum plano disponível"
            description="Fale com a gestão da sua unidade para conhecer as opções."
          />
        </Card>
      ) : (
        <PlanGrid
          plans={plans.data}
          currentPlanId={openSubscription?.plan.id}
          canContract={canContract}
          onSelect={subscribe.select}
        />
      )}
      <SubscribeDialog
        open={subscribe.isDialogOpen}
        plan={subscribe.plan}
        isSubmitting={subscribe.isSubmitting}
        onClose={subscribe.close}
        onConfirm={subscribe.confirm}
      />
    </div>
  );
}
