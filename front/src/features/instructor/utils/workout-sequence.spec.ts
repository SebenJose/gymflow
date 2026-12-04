import { describe, expect, it } from 'vitest';
import {
  formatDayMonth,
  formatLastWorkoutDay,
  lastWorkoutWindowStart,
  mayHaveOlderWorkout,
  lastStartByWorkout,
  needsUpdate,
  workoutLetter,
} from './workout-sequence';

const TODAY = '2026-11-26';

describe('workoutLetter', () => {
  it('usa as letras e, depois do Z, o número da posição', () => {
    expect([0, 1, 25, 26].map(workoutLetter)).toEqual(['A', 'B', 'Z', '27']);
  });
});

describe('formatLastWorkoutDay', () => {
  it('sem treino na janela: nunca feito, ou nenhum nos últimos 90 dias se o aluno já treinou', () => {
    expect(formatLastWorkoutDay(undefined, TODAY, false)).toBe('Nunca feito');
    expect(formatLastWorkoutDay(undefined, TODAY, true)).toBe('nenhum nos últimos 90 dias');
  });

  it('hoje, ontem ou dia da semana com data', () => {
    expect(formatLastWorkoutDay('2026-11-26T10:42:00.000Z', TODAY, true)).toBe('Hoje');
    expect(formatLastWorkoutDay('2026-11-25T21:00:00.000Z', TODAY, true)).toBe('Ontem');
    expect(formatLastWorkoutDay('2026-11-23T10:00:00.000Z', TODAY, true)).toBe('Seg, 23/11');
  });

  it('conta o dia no fuso da academia', () => {
    // 01:30 UTC do dia 26 ainda é dia 25 em São Paulo.
    expect(formatLastWorkoutDay('2026-11-26T01:30:00.000Z', TODAY, true)).toBe('Ontem');
  });
});

describe('needsUpdate', () => {
  it('pede atualização a partir de 30 dias sem mudança', () => {
    expect(needsUpdate('2026-10-28T12:00:00.000Z', TODAY)).toBe(false);
    expect(needsUpdate('2026-10-27T12:00:00.000Z', TODAY)).toBe(true);
  });
});

describe('lastStartByWorkout', () => {
  it('fica com o treino mais recente de cada ficha e ignora treino sem ficha', () => {
    const last = lastStartByWorkout([
      { workoutId: 'a', startedAt: '2026-11-26T10:00:00.000Z' },
      { workoutId: null, startedAt: '2026-11-25T10:00:00.000Z' },
      { workoutId: 'a', startedAt: '2026-11-20T10:00:00.000Z' },
      { workoutId: 'b', startedAt: '2026-11-19T10:00:00.000Z' },
    ]);
    expect(Object.fromEntries(last)).toEqual({
      a: '2026-11-26T10:00:00.000Z',
      b: '2026-11-19T10:00:00.000Z',
    });
  });
});

describe('formatDayMonth', () => {
  it('dia e mês no fuso da academia', () => {
    expect(formatDayMonth('2026-11-24T12:00:00.000Z')).toBe('24/11');
    expect(formatDayMonth('2026-11-25T01:00:00.000Z')).toBe('24/11');
  });
});

describe('lastWorkoutWindowStart', () => {
  it('volta 89 dias, contando hoje como o 90º', () => {
    expect(lastWorkoutWindowStart('2026-11-26')).toBe('2026-08-29');
  });
});

describe('mayHaveOlderWorkout', () => {
  it('só quando o aluno já treinou e a ficha é mais velha que a janela de 90 dias', () => {
    expect(mayHaveOlderWorkout('2026-08-01T12:00:00.000Z', TODAY, true)).toBe(true);
    expect(mayHaveOlderWorkout('2026-11-20T12:00:00.000Z', TODAY, true)).toBe(false);
    expect(mayHaveOlderWorkout('2026-08-01T12:00:00.000Z', TODAY, false)).toBe(false);
  });
});
