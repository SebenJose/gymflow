import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import type { UseAttendanceResult } from '../hooks/use-attendance-report';
import { AttendanceReportBody } from './attendance-report-body';
import { AttendanceSkeleton } from './attendance-skeleton';

type AttendanceReportViewProps = {
  report: UseAttendanceResult;
  errorMessage: string;
  // Meta mensal de treinos do aluno, mostrada no gráfico; null/undefined quando não há.
  monthlyGoal?: number | null | undefined;
};

// Corpo do relatório (erro, esqueleto, números do mês, gráfico e atividades). O cabeçalho e o
// seletor de período ficam com quem usa.
export function AttendanceReportView({
  report,
  errorMessage,
  monthlyGoal,
}: AttendanceReportViewProps): ReactElement {
  const { data, error, isLoading, reload } = report;

  if (error !== undefined) {
    return (
      <Card>
        <ErrorState message={errorMessage} onRetry={reload} />
      </Card>
    );
  }
  if (isLoading || data === undefined) return <AttendanceSkeleton />;
  return (
    <AttendanceReportBody data={data} months={report.months} monthlyGoal={monthlyGoal ?? null} />
  );
}
