'use client';

import { UserPlus } from 'lucide-react';
import type { ReactElement } from 'react';
import { LinkButton } from '@/components/ui/link-button';
import { PageHeader } from '@/components/ui/page-header';
import { getAcademyToday } from '@/lib/academy-time';
import { useOverview } from '../hooks/use-overview';
import { monthLabel } from '../utils/overview-view';
import { OccupancyList } from './occupancy-list';
import { OverviewMetrics } from './overview-metrics';
import { UnitSelect } from './unit-select';
import { UpcomingInvoicesPanel } from './upcoming-invoices-panel';

// Abre o diálogo de criação de usuário já com o papel de aluno.
const NEW_STUDENT_HREF = '/admin/usuarios?novo=aluno';

// Visão geral do admin (tela 13): cabeçalho com unidade, KPIs, mensalidades e ocupação.
export function OverviewScreen(): ReactElement {
  const { overview, units, unitId, changeUnit, exportInvoices } = useOverview();
  const today = getAcademyToday();
  const unitName = units.find((unit) => unit.id === unitId)?.name;
  const scope = unitName ?? 'Todas as unidades';
  const hasError = overview.error !== undefined;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Visão geral"
        subtitle={`${scope} · ${monthLabel(today.slice(0, 7))}`}
        actions={
          <>
            <UnitSelect units={units} value={unitId} onChange={changeUnit} />
            <LinkButton href={NEW_STUDENT_HREF} variant="primary">
              <UserPlus aria-hidden="true" className="size-4" />
              Novo aluno
            </LinkButton>
          </>
        }
      />
      <OverviewMetrics overview={overview} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <UpcomingInvoicesPanel
          invoices={overview.data?.upcomingInvoices}
          today={today}
          hasError={hasError}
          onRetry={overview.reload}
          onExport={exportInvoices}
        />
        <OccupancyList
          modalities={overview.data?.occupancy.modalities}
          tip={overview.data?.occupancy.tip ?? null}
          hasError={hasError}
          onRetry={overview.reload}
        />
      </div>
    </div>
  );
}
