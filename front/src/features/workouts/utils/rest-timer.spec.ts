import { describe, expect, it } from 'vitest';
import { restEndsAt, restSecondsLeft } from './rest-timer';

describe('cronômetro de descanso', () => {
  const start = 1_000_000;

  it('começa com o descanso inteiro e conta para baixo', () => {
    const endsAt = restEndsAt(60, start);
    expect(restSecondsLeft(endsAt, start)).toBe(60);
    expect(restSecondsLeft(endsAt, start + 18_000)).toBe(42);
  });

  it('arredonda para cima e para em zero', () => {
    const endsAt = restEndsAt(10, start);
    expect(restSecondsLeft(endsAt, start + 9_200)).toBe(1);
    expect(restSecondsLeft(endsAt, start + 15_000)).toBe(0);
  });
});
