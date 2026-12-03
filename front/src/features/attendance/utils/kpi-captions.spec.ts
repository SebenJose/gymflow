import { describe, expect, it } from 'vitest';
import { buildKpiCells } from './kpi-captions';
import type { MonthKpis } from './month-kpis';

const BASE: MonthKpis = {
  monthName: 'novembro',
  previousMonthName: 'outubro',
  trainingDays: 12,
  previousTrainingDays: 9,
  classesAttended: 5,
  favoriteClass: 'Spinning',
  currentStreak: 4,
  recordStreak: 9,
  exercisesDone: 96,
};

describe('buildKpiCells', () => {
  it('monta as quatro células como no protótipo', () => {
    expect(buildKpiCells(BASE)).toEqual([
      { label: 'Treinos no mês', value: '12', caption: '+3 vs. outubro', tone: 'success' },
      { label: 'Aulas no mês', value: '5', caption: 'Spinning é a favorita', tone: 'muted' },
      { label: 'Sequência atual', value: '4 dias', caption: 'Recorde: 9 dias', tone: 'muted' },
      { label: 'Exercícios concluídos', value: '96', caption: 'no mês de novembro', tone: 'muted' },
    ]);
  });

  it('queda em vermelho, empate neutro, sem aulas e singular', () => {
    const cells = buildKpiCells({
      ...BASE,
      trainingDays: 7,
      classesAttended: 0,
      favoriteClass: undefined,
      currentStreak: 1,
      recordStreak: 1,
    });
    expect(cells[0]).toMatchObject({ caption: '−2 vs. outubro', tone: 'danger' });
    expect(cells[1]?.caption).toBe('Nenhuma aula este mês');
    expect(cells[2]).toMatchObject({ value: '1 dia', caption: 'Recorde: 1 dia' });
    expect(buildKpiCells({ ...BASE, trainingDays: 9 })[0]).toMatchObject({
      caption: 'igual a outubro',
      tone: 'muted',
    });
  });
});
