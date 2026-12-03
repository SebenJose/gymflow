import { describe, expect, it } from 'vitest';
import { formatActivityTime } from './academy-time';

const TODAY = '2026-11-24';

describe('formatActivityTime', () => {
  it('hoje e ontem com a hora da academia', () => {
    expect(formatActivityTime('2026-11-24T10:42:00.000Z', TODAY)).toBe('Hoje, 07:42');
    expect(formatActivityTime('2026-11-23T21:30:00.000Z', TODAY)).toBe('Ontem, 18:30');
  });

  it('dias anteriores como no protótipo: "Sáb, 21/11"', () => {
    expect(formatActivityTime('2026-11-21T15:00:00.000Z', TODAY)).toBe('Sáb, 21/11');
  });
});
