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

// Só decide o estado da lista (erro, carregando, vazio, tabela); o cabeçalho e os diálogos ficam na tela.
export function PlansAdminContent({ admin }: PlansAdminContentProps): ReactElement {
  if (admin.error) {
    return (
      <Card>
        <ErrorState onRetry={admin.reload} />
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
      togglingIds={admin.togglingIds}
      onEdit={admin.form.openEdit}
      onToggle={admin.toggleStatus}
      onDelete={admin.deletion.request}
    />
  );
}
