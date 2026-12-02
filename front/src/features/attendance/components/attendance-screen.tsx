'use client';

import type { ReactElement } from 'react';
import { useAttendance } from '../hooks/use-attendance';
import { AttendanceReportView } from './attendance-report-view';
import { PeriodSelect } from './period-select';

// Compõe o histórico: a página só renderiza esta tela.
export function AttendanceScreen(): ReactElement {
  const attendance = useAttendance();

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-[32px]">
            Histórico de frequência
          </h1>
          <p className="text-sm text-muted">Seus treinos e aulas registrados mês a mês.</p>
        </div>
        <PeriodSelect value={attendance.months} onChange={attendance.selectPeriod} />
      </header>
      <AttendanceReportView
        report={attendance}
        errorMessage="Não foi possível carregar seu histórico"
      />
    </div>
  );
}
