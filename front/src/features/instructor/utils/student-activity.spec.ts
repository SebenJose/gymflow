import { describe, expect, it } from 'vitest';
import type { Student } from '../schemas/student-schema';
import { paginate } from './pagination';
import { formatLastTrained, hasStaleWorkouts, isInactive } from './student-activity';
import { countByFilter, matchesQuery } from './student-filters';
import { toStudentsCsv } from './students-csv';

const TODAY = '2026-03-20';

function student(overrides: Partial<Student>): Student {
  return {
    id: 's1',
    name: 'Ana Lima',
    email: 'ana@gymflow.dev',
    isActive: true,
    birthDate: null,
    monthlyWorkoutGoal: null,
    planName: 'Mensal',
    subscriptionStatus: 'active',
    workoutCount: 2,
    workoutsUpdatedAt: '2026-03-10T12:00:00.000Z',
    lastTrainedAt: '2026-03-20T10:42:00.000Z',
    recentTrainingDays: 12,
    ...overrides,
  };
}

describe('formatLastTrained', () => {
  it('mostra hoje com a hora da academia, ontem e há N dias', () => {
    expect(formatLastTrained('2026-03-20T10:42:00.000Z', TODAY)).toBe('Hoje, 07:42');
    expect(formatLastTrained('2026-03-19T22:00:00.000Z', TODAY)).toBe('Ontem');
    expect(formatLastTrained('2026-03-11T15:00:00.000Z', TODAY)).toBe('Há 9 dias');
    expect(formatLastTrained(null, TODAY)).toBe('Nunca treinou');
  });
});

describe('filtros', () => {
  it('ficha desatualizada a partir de 30 dias sem alteração', () => {
    expect(
      hasStaleWorkouts(student({ workoutsUpdatedAt: '2026-02-18T12:00:00.000Z' }), TODAY),
    ).toBe(true);
    expect(
      hasStaleWorkouts(student({ workoutsUpdatedAt: '2026-02-19T12:00:00.000Z' }), TODAY),
    ).toBe(false);
    expect(hasStaleWorkouts(student({ workoutsUpdatedAt: null }), TODAY)).toBe(false);
  });

  it('sem treinar a partir de 7 dias, ou se nunca treinou', () => {
    expect(isInactive(student({ lastTrainedAt: '2026-03-13T15:00:00.000Z' }), TODAY)).toBe(true);
    expect(isInactive(student({ lastTrainedAt: '2026-03-14T15:00:00.000Z' }), TODAY)).toBe(false);
    expect(isInactive(student({ lastTrainedAt: null }), TODAY)).toBe(true);
  });

  it('conta cada filtro e busca por nome ou e-mail', () => {
    const list = [student({}), student({ id: 's2', lastTrainedAt: null })];
    expect(countByFilter(list, TODAY)).toEqual({ all: 2, stale: 0, inactive: 1 });
    expect(matchesQuery(student({}), '  ANA@ ')).toBe(true);
    expect(matchesQuery(student({}), 'bruno')).toBe(false);
  });
});

describe('paginate', () => {
  it('limita a página às existentes e informa o intervalo mostrado', () => {
    const page = paginate([1, 2, 3, 4, 5], 9, 2);
    expect(page).toEqual({ items: [5], page: 3, pageCount: 3, from: 5, to: 5, total: 5 });
    expect(paginate([], 1, 2)).toMatchObject({ items: [], pageCount: 1, from: 0, to: 0 });
  });
});

describe('toStudentsCsv', () => {
  it('separa por ponto e vírgula e escapa aspas', () => {
    const csv = toStudentsCsv([student({ name: 'Ana "Aninha"; Lima', planName: null })], TODAY);
    expect(csv.split('\r\n')).toEqual([
      'Aluno;E-mail;Plano;Fichas;Último treino;Treinos (30d)',
      '"Ana ""Aninha""; Lima";ana@gymflow.dev;Sem plano;2;Hoje, 07:42;12',
    ]);
  });
});
