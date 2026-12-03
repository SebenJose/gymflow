import type { ReactElement } from 'react';
import type { AttendanceReport } from '../hooks/use-attendance-report';
import { buildKpiCells } from '../utils/kpi-captions';
import { buildMonthKpis } from '../utils/month-kpis';
import { getMonthKeys, getPeriodRange, type PeriodMonths } from '../utils/period';
import { sliceActivity } from '../utils/period-slice';
import { buildRecentActivity } from '../utils/recent-activity';
import { buildMonthBars } from '../utils/training-stats';
import { ActivityList } from './activity-list';
import { AttendanceSummaryCards } from './attendance-summary';
import { MonthlyChart } from './monthly-chart';

type AttendanceReportBodyProps = {
  data: AttendanceReport;
  months: PeriodMonths;
  monthlyGoal: number | null;
};

// Os números do mês usam todos os dados carregados; o gráfico e as atividades, só o período.
export function AttendanceReportBody({
  data,
  months,
  monthlyGoal,
}: AttendanceReportBodyProps): ReactElement {
  const inPeriod = sliceActivity(data, getPeriodRange(data.today, months).from);
  return (
    <>
      <AttendanceSummaryCards cells={buildKpiCells(buildMonthKpis(data, data.today))} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <MonthlyChart
          bars={buildMonthBars(getMonthKeys(data.today, months), inPeriod.completions)}
          monthlyGoal={monthlyGoal}
        />
        <ActivityList items={buildRecentActivity(inPeriod, data.today)} />
      </div>
    </>
  );
}
