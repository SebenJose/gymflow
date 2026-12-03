import { describe, expect, it } from 'vitest';
import { formatDayMonth, formatLastDone } from './day-labels';

describe('formatLastDone', () => {
  const today = '2026-12-03';

  it('"Hoje", "Nunca feito" e o dia da semana com a data nos outros casos', () => {
    expect(formatLastDone(today, today)).toBe('Hoje');
    expect(formatLastDone(undefined, today)).toBe('Nunca feito');
    expect(formatLastDone('2026-11-30', today)).toBe('Seg, 30/11');
  });
});

describe('formatDayMonth', () => {
  it('não muda o dia por causa do fuso', () => {
    expect(formatDayMonth('2026-12-01')).toBe('01/12');
  });
});
