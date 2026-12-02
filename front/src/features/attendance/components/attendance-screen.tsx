'use client';

import type { ReactElement } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { useAttendance } from '../hooks/use-attendance';
import { AttendanceReportView } from './attendance-report-view';
import { PeriodSelect } from './period-select';

// Compõe o histórico: a página só renderiza esta tela.
export function AttendanceScreen(): ReactElement {
  const attendance = useAttendance();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Histórico de frequência"
        subtitle="Seus treinos e aulas registrados mês a mês."
        actions={<PeriodSelect value={attendance.months} onChange={attendance.selectPeriod} />}
      />
      <AttendanceReportView
        report={attendance}
        errorMessage="Não foi possível carregar seu histórico"
      />
    </div>
  );
}
