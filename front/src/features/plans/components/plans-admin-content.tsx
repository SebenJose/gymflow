'use client';

import { CreditCard } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import type { UsePlansAdminResult } from '../hooks/use-plans-admin';
import { PlansTable } from './plans-table';
import { PlansTableSkeleton } from './plans-table-skeleton';

type PlansAdminContentProps = {
  admin: UsePlansAdminResult;
};

// Só decide o estado da lista (erro, carregando, vazio, tabela); o cabeçalho, o painel e o diálogo de exclusão ficam na tela.
export function PlansAdminContent({ admin }: PlansAdminContentProps): ReactElement {
  if (admin.error) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar os planos" onRetry={admin.reload} />
      </Card>
    );
  }
  // Esqueleto só sem dados: em recarga a lista antiga continua na tela.
  if (admin.plans === undefined) {
    return <PlansTableSkeleton />;
  }
  if (admin.plans.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={CreditCard}
          title="Nenhum plano cadastrado"
          description="Crie o primeiro plano para os alunos poderem contratar."
          action={<Button onClick={admin.form.openCreate}>Novo plano</Button>}
        />
      </Card>
    );
  }
  return (
    <PlansTable
      plans={admin.plans}
      subscriberCounts={admin.subscriberCounts}
      selectedId={admin.form.isOpen ? admin.form.editingPlan?.id : undefined}
      onEdit={admin.form.openEdit}
      onDelete={admin.deletion.request}
    />
  );
}
