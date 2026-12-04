'use client';

import { CalendarDays } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import type { UseClassesStaffResult } from '../hooks/use-classes-staff';
import { StaffDayList } from './staff-day-list';
import { StaffWeekGrid } from './staff-week-grid';
import { StaffWeekSkeleton } from './staff-week-skeleton';

type StaffClassesContentProps = {
  staff: UseClassesStaffResult;
};

// Só decide o estado da semana (erro, carregando, vazia, grade); a barra e os diálogos ficam na tela.
export function StaffClassesContent({ staff }: StaffClassesContentProps): ReactElement {
  const { week } = staff;
  if (staff.reloadUnits !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar as unidades" onRetry={staff.reloadUnits} />
      </Card>
    );
  }
  if (week.error) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar as aulas" onRetry={week.reload} />
      </Card>
    );
  }
  if (week.grid === undefined) {
    return <StaffWeekSkeleton />;
  }
  if (week.grid.rows.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={CalendarDays}
          title="Nenhuma aula nesta semana"
          description="Cadastre uma aula coletiva ou veja outra semana pelas setas acima."
          action={<Button onClick={staff.openCreate}>Nova aula</Button>}
        />
      </Card>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <StaffWeekGrid
        grid={week.grid}
        highlightedClassId={week.highlightedClassId}
        onSelect={staff.form.openEdit}
      />
      <StaffDayList
        grid={week.grid}
        highlightedClassId={week.highlightedClassId}
        onSelect={staff.form.openEdit}
      />
      <p className="text-sm text-muted">
        Clique em uma aula para editar horário, instrutor, sala e limite de vagas.
      </p>
    </div>
  );
}
