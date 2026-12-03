'use client';

import { CalendarDays } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import type { UseClassesStaffResult } from '../hooks/use-classes-staff';
import { StaffClassTable } from './staff-class-table';
import { StaffClassTableSkeleton } from './staff-class-table-skeleton';

type StaffClassesContentProps = {
  staff: UseClassesStaffResult;
};

// Só decide o estado da lista (erro, carregando, vazio, tabela); o cabeçalho e os diálogos ficam na tela.
export function StaffClassesContent({ staff }: StaffClassesContentProps): ReactElement {
  if (staff.error) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar as aulas" onRetry={staff.reload} />
      </Card>
    );
  }
  // Esqueleto só sem dados: em recarga a lista antiga continua na tela.
  if (staff.classes === undefined) {
    return <StaffClassTableSkeleton />;
  }
  if (staff.classes.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={CalendarDays}
          title="Nenhuma aula nos próximos 30 dias"
          description="Cadastre uma aula coletiva para os alunos reservarem vaga."
          action={<Button onClick={staff.form.openCreate}>Nova aula</Button>}
        />
      </Card>
    );
  }
  return (
    <StaffClassTable
      classes={staff.classes}
      onEdit={staff.form.openEdit}
      onDelete={staff.deletion.request}
      onRoster={staff.openRoster}
    />
  );
}
