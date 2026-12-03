import { describe, expect, it } from 'vitest';
import type { Completion } from '@/features/workouts';
import { countDaysBetween, weekStart } from './month-grid';
import { countTrainedDaysThisWeek, describeWeek } from './week-summary';

function completionOn(completedOn: string): Completion {
  return {
    id: completedOn,
    studentId: 's1',
    workoutId: 'A',
    exerciseId: `e-${completedOn}`,
    workoutName: 'Treino A',
    exerciseName: 'Supino',
    sets: 3,
    reps: 10,
    loadKg: null,
    completedSets: [],
    notes: null,
    completedOn,
    completedAt: `${completedOn}T12:00:00.000Z`,
  };
}

describe('weekStart', () => {
  it('volta para a segunda-feira, inclusive atravessando o mês', () => {
    expect(weekStart('2026-12-03')).toBe('2026-11-30'); // quinta
    expect(weekStart('2026-11-30')).toBe('2026-11-30'); // a própria segunda
    expect(weekStart('2026-12-06')).toBe('2026-11-30'); // domingo fecha a semana
  });
});

describe('countDaysBetween', () => {
  it('conta só os dias dentro do intervalo, com as pontas', () => {
    const days = new Set(['2026-11-29', '2026-11-30', '2026-12-03', '2026-12-04']);
    expect(countDaysBetween(days, '2026-11-30', '2026-12-03')).toBe(2);
  });
});

describe('countTrainedDaysThisWeek', () => {
  it('conta dias distintos da segunda até hoje, mesmo com vários exercícios no dia', () => {
    const completions = [
      completionOn('2026-11-29'),
      completionOn('2026-11-30'),
      completionOn('2026-12-02'),
      { ...completionOn('2026-12-02'), id: 'outro' },
    ];
    expect(countTrainedDaysThisWeek(completions, '2026-12-03')).toBe(2);
  });
});

describe('describeWeek', () => {
  it('usa singular, plural e uma frase própria para zero', () => {
    expect(describeWeek(0)).toBe('você ainda não treinou esta semana');
    expect(describeWeek(1)).toBe('você treinou 1 vez esta semana');
    expect(describeWeek(3)).toBe('você treinou 3 vezes esta semana');
  });
});
