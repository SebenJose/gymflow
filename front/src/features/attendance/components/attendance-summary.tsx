import type { ReactElement } from 'react';
import type { AttendanceSummary } from '../schemas/attendance-schema';

type AttendanceSummaryCardsProps = {
  summary: AttendanceSummary;
  trainingDays: number;
  exercisesDone: number;
};

// Sem aulas com registro não há percentual: "-" evita mostrar 0% como se fosse falta.
const EMPTY_PERCENT_LABEL = '-';

function formatPercent(percent: number | null): string {
  return percent === null ? EMPTY_PERCENT_LABEL : `${percent}%`;
}

export function AttendanceSummaryCards({
  summary,
  trainingDays,
  exercisesDone,
}: AttendanceSummaryCardsProps): ReactElement {
  const stats = [
    { label: 'Treinos', value: String(trainingDays) },
    { label: 'Aulas assistidas', value: String(summary.attended) },
    { label: 'Faltas', value: String(summary.missed) },
    { label: 'Sem registro', value: String(summary.notRecorded) },
    { label: 'Frequência', value: formatPercent(summary.attendancePercent) },
    { label: 'Exercícios concluídos', value: String(exercisesDone) },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5"
        >
          <dt className="text-sm text-muted">{stat.label}</dt>
          <dd className="text-2xl font-semibold text-foreground">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
