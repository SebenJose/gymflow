import type { MonthKpis } from './month-kpis';

export type KpiTone = 'success' | 'danger' | 'muted';

export type KpiCell = { label: string; value: string; caption: string; tone: KpiTone };

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

// "+3 vs. outubro" em verde, "−2 vs. outubro" em vermelho, "igual a outubro" neutro.
function trendCaption(
  current: number,
  previous: number,
  previousMonth: string,
): Pick<KpiCell, 'caption' | 'tone'> {
  const diff = current - previous;
  if (diff > 0) return { caption: `+${diff} vs. ${previousMonth}`, tone: 'success' };
  if (diff < 0) return { caption: `−${Math.abs(diff)} vs. ${previousMonth}`, tone: 'danger' };
  return { caption: `igual a ${previousMonth}`, tone: 'muted' };
}

/** As quatro células do topo do histórico, na ordem do protótipo. */
export function buildKpiCells(kpis: MonthKpis): KpiCell[] {
  return [
    {
      label: 'Treinos no mês',
      value: String(kpis.trainingDays),
      ...trendCaption(kpis.trainingDays, kpis.previousTrainingDays, kpis.previousMonthName),
    },
    {
      label: 'Aulas no mês',
      value: String(kpis.classesAttended),
      caption:
        kpis.favoriteClass === undefined
          ? 'Nenhuma aula este mês'
          : `${kpis.favoriteClass} é a favorita`,
      tone: 'muted',
    },
    {
      label: 'Sequência atual',
      value: plural(kpis.currentStreak, 'dia', 'dias'),
      caption: `Recorde: ${plural(kpis.recordStreak, 'dia', 'dias')}`,
      tone: 'muted',
    },
    {
      label: 'Exercícios concluídos',
      value: String(kpis.exercisesDone),
      caption: `no mês de ${kpis.monthName}`,
      tone: 'muted',
    },
  ];
}
