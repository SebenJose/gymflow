import { describe, expect, it } from 'vitest';
import { formatWorkoutPlan, formatWorkoutTitle } from './workout-goal';

describe('formatWorkoutTitle', () => {
  it('junta nome e foco', () => {
    expect(formatWorkoutTitle({ name: 'Treino A', focus: 'Peito e tríceps' })).toBe(
      'Treino A · Peito e tríceps',
    );
  });

  it('usa só o nome quando não há foco', () => {
    expect(formatWorkoutTitle({ name: 'Treino A', focus: null })).toBe('Treino A');
  });
});

describe('formatWorkoutPlan', () => {
  it('mostra objetivo e frequência', () => {
    expect(formatWorkoutPlan({ goal: 'hypertrophy', weeklyFrequency: 2 })).toBe(
      'Hipertrofia · 2× por semana',
    );
  });

  it('mostra só o que estiver definido', () => {
    expect(formatWorkoutPlan({ goal: null, weeklyFrequency: 3 })).toBe('3× por semana');
  });

  it('devolve null sem objetivo nem frequência', () => {
    expect(formatWorkoutPlan({ goal: null, weeklyFrequency: null })).toBeNull();
  });
});
