import { describe, expect, it } from 'vitest';
import type { Workout } from '@/features/workouts';
import {
  ageOn,
  describeStudentProfile,
  formatShortDay,
  formatWorkoutCount,
  studentObjective,
} from './student-profile';

describe('ageOn', () => {
  it('só completa o ano no dia do aniversário', () => {
    expect(ageOn('1997-03-14', '2026-03-13')).toBe(28);
    expect(ageOn('1997-03-14', '2026-03-14')).toBe(29);
    expect(ageOn('1997-03-14', '2026-12-03')).toBe(29);
  });
});

describe('formatShortDay', () => {
  it('dia e mês, ou traço sem data', () => {
    expect(formatShortDay('2026-10-15', '2026-12-03')).toBe('15/10');
    expect(formatShortDay(undefined, '2026-12-03')).toBe('—');
    expect(formatShortDay('2027-01-15', '2026-12-03')).toBe('15/01/2027');
  });
});

describe('studentObjective', () => {
  const goal = (value: Workout['goal']): Pick<Workout, 'goal'> => ({ goal: value });

  it('usa o objetivo da primeira ficha que tiver um', () => {
    expect(studentObjective([goal(null), goal('hypertrophy'), goal('strength')])).toBe(
      'hipertrofia',
    );
    expect(studentObjective([goal(null)])).toBeUndefined();
  });
});

describe('describeStudentProfile', () => {
  it('junta plano, idade e objetivo, omitindo o que faltar', () => {
    const student = { planName: 'Anual', birthDate: '1997-03-14' };
    expect(describeStudentProfile(student, 'hipertrofia', '2026-12-03')).toBe(
      'Anual · 29 anos · objetivo: hipertrofia',
    );
    expect(
      describeStudentProfile({ planName: null, birthDate: null }, undefined, '2026-12-03'),
    ).toBe('Sem plano');
  });
});

describe('formatWorkoutCount', () => {
  it('usa o singular só para 1', () => {
    expect(formatWorkoutCount(1)).toBe('1 treino');
    expect(formatWorkoutCount(12)).toBe('12 treinos');
  });
});
