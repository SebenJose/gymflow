import { describe, expect, it } from 'vitest';
import { toDayChip } from './day-chip';

describe('toDayChip', () => {
  it('abrevia o dia da semana como no protótipo', () => {
    expect(toDayChip('2026-11-25')).toEqual({
      day: '2026-11-25',
      weekday: 'Qua',
      initial: 'Q',
      dayNumber: '25',
      label: 'quarta-feira, 25 de novembro',
    });
  });

  it('não deixa o ponto da abreviação', () => {
    expect(toDayChip('2026-11-29').weekday).toBe('Dom');
  });
});
