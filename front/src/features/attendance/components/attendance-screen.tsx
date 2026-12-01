'use client';

import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { useAttendance } from '../hooks/use-attendance';
import { buildRecentActivity } from '../utils/recent-activity';
import { buildMonthBars, countTrainingDays } from '../utils/training-stats';
import { ActivityList } from './activity-list';
import { AttendanceSkeleton } from './attendance-skeleton';
import { AttendanceSummaryCards } from './attendance-summary';
import { MonthlyChart } from './monthly-chart';
import { PeriodSelect } from './period-select';

// Compõe o histórico: a página só renderiza esta tela.
export function AttendanceScreen(): ReactElement {
  const attendance = useAttendance();
  const { data, error, isLoading, months, selectPeriod, reload } = attendance;
  // useAsync mantém os dados antigos durante a recarga: sem isso o período novo mostraria o anterior.
  const showSkeleton = error === undefined && (isLoading || data === undefined);
  const showContent = error === undefined && !isLoading && data !== undefined;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-[32px]">
            Histórico de frequência
          </h1>
          <p className="text-sm text-muted">Seus treinos e aulas registrados mês a mês.</p>
        </div>
        <PeriodSelect value={months} onChange={selectPeriod} />
      </header>
      {error !== undefined ? (
        <Card>
          <ErrorState message="Não foi possível carregar seu histórico" onRetry={reload} />
        </Card>
      ) : null}
      {showSkeleton ? <AttendanceSkeleton /> : null}
      {showContent && data !== undefined ? (
        <>
          <AttendanceSummaryCards
            summary={data.summary}
            trainingDays={countTrainingDays(data.completions)}
            exercisesDone={data.completions.length}
          />
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <MonthlyChart bars={buildMonthBars(data.monthKeys, data.completions)} />
            <ActivityList items={buildRecentActivity(data.classes, data.completions, data.today)} />
          </div>
        </>
      ) : null}
    </div>
  );
}
