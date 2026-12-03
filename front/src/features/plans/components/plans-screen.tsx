'use client';

import { CreditCard } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { usePlansScreen } from '../hooks/use-plans-screen';
import { PlanGridSkeleton } from './plan-grid-skeleton';
import { PlansContent } from './plans-content';

const DEFAULT_SUBTITLE = 'Escolha o plano que cabe na sua rotina.';

// Tela 4 (Planos): cabeçalho, estados de carga e o conteúdo; a página só compõe este componente.
export function PlansScreen(): ReactElement {
  const screen = usePlansScreen();
  const { openSubscription } = screen.subscriptions;
  const subtitle =
    openSubscription === undefined
      ? DEFAULT_SUBTITLE
      : `Seu plano atual é o ${openSubscription.plan.name}. Troque quando quiser, sem multa.`;

  let body: ReactElement;
  if (screen.error !== undefined) {
    body = (
      <Card>
        <ErrorState message="Não foi possível carregar os planos" onRetry={screen.retry} />
      </Card>
    );
  } else if (screen.plans.data === undefined || screen.subscriptions.data === undefined) {
    // Esqueleto só sem dados: após uma recarga os dados antigos continuam, então a tela não pisca.
    body = <PlanGridSkeleton />;
  } else if (screen.plans.data.length === 0) {
    body = (
      <Card>
        <EmptyState
          icon={CreditCard}
          title="Nenhum plano disponível"
          description="Fale com a gestão da sua unidade para conhecer as opções."
        />
      </Card>
    );
  } else {
    body = <PlansContent screen={screen} plans={screen.plans.data} />;
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Planos" subtitle={subtitle} />
      {body}
    </div>
  );
}
