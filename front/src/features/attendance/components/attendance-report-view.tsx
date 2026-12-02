import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import type { UseAttendanceResult } from '../hooks/use-attendance-report';
import { buildRecentActivity } from '../utils/recent-activity';
import { buildMonthBars, countTrainingDays } from '../utils/training-stats';
import { ActivityList } from './activity-list';
import { AttendanceSkeleton } from './attendance-skeleton';
import { AttendanceSummaryCards } from './attendance-summary';
import { MonthlyChart } from './monthly-chart';

type AttendanceReportViewProps = {
  report: UseAttendanceResult;
  errorMessage: string;
};

// Corpo do relatório (erro, esqueleto, cartões, gráfico e atividades). O cabeçalho e o seletor de período ficam com quem usa.
export function AttendanceReportView({
  report,
  errorMessage,
}: AttendanceReportViewProps): ReactElement {
  const { data, error, isLoading, reload } = report;
  // useAsync mantém os dados antigos durante a recarga: sem isso o período novo mostraria o anterior.
  const showSkeleton = error === undefined && (isLoading || data === undefined);
  const showContent = error === undefined && !isLoading && data !== undefined;

  return (
    <>
      {error !== undefined ? (
        <Card>
          <ErrorState message={errorMessage} onRetry={reload} />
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
    </>
  );
}
