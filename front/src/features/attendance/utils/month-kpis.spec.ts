import { describe, expect, it } from 'vitest';
import type { Completion } from '@/features/workouts';
import type { AttendedClass } from '../schemas/attendance-schema';
import { buildMonthKpis, computeStreaks } from './month-kpis';

const TODAY = '2026-12-03';

function completion(completedOn: string, id = completedOn): Completion {
  return {
    id,
    studentId: 's1',
    workoutId: 'w1',
    exerciseId: `e-${id}`,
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

function lesson(name: string, startsAt: string, attended: boolean | null): AttendedClass {
  return {
    id: `${name}-${startsAt}`,
    attended,
    class: { id: name, name, startsAt, instructor: null, room: null },
  };
}

describe('computeStreaks', () => {
  it('conta a sequência até hoje e o maior recorde', () => {
    const days = new Set(['2026-11-20', '2026-11-21', '2026-11-22', '2026-12-02', '2026-12-03']);
    expect(computeStreaks(days, TODAY)).toEqual({ current: 2, record: 3 });
  });

  it('sem atividade hoje, a sequência que termina ontem continua valendo', () => {
    expect(computeStreaks(new Set(['2026-12-01', '2026-12-02']), TODAY).current).toBe(2);
    expect(computeStreaks(new Set(['2026-12-01']), TODAY).current).toBe(0);
  });
});

describe('buildMonthKpis', () => {
  it('treinos por dia distinto, mês anterior, aulas com presença e a favorita', () => {
    const kpis = buildMonthKpis(
      {
        completions: [
          completion('2026-12-01', 'a'),
          completion('2026-12-01', 'b'),
          completion('2026-12-03'),
          completion('2026-11-10'),
        ],
        classes: [
          lesson('Yoga', '2026-12-02T21:00:00.000Z', true),
          lesson('Spinning', '2026-12-01T21:00:00.000Z', true),
          lesson('Spinning', '2026-12-02T10:00:00.000Z', true),
          lesson('Funcional', '2026-12-02T12:00:00.000Z', false),
          lesson('Yoga', '2026-11-28T21:00:00.000Z', true),
        ],
      },
      TODAY,
    );
    expect(kpis).toMatchObject({
      monthName: 'dezembro',
      previousMonthName: 'novembro',
      trainingDays: 2,
      previousTrainingDays: 1,
      classesAttended: 3,
      favoriteClass: 'Spinning',
      currentStreak: 3,
      exercisesDone: 3,
    });
  });
});
