'use client';

import { Building2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import type { UseUnitsAdminResult } from '../hooks/use-units-admin';
import { UnitsTable } from './units-table';
import { UnitsTableSkeleton } from './units-table-skeleton';

type UnitsAdminContentProps = {
  admin: UseUnitsAdminResult;
};

// Só decide o estado da lista; cabeçalho, painel e diálogo de exclusão ficam na tela.
export function UnitsAdminContent({ admin }: UnitsAdminContentProps): ReactElement {
  if (admin.error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar as unidades" onRetry={admin.reload} />
      </Card>
    );
  }
  if (admin.units === undefined) return <UnitsTableSkeleton />;
  // A API sempre tem a unidade padrão; lista vazia só se algo saiu do esperado.
  if (admin.units.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Building2}
          title="Nenhuma unidade cadastrada"
          description="Cadastre a primeira unidade da academia."
        />
      </Card>
    );
  }
  return (
    <UnitsTable
      units={admin.units}
      selectedId={admin.form.isOpen ? admin.form.editingUnit?.id : undefined}
      onEdit={admin.form.openEdit}
      onDelete={admin.deletion.request}
    />
  );
}
