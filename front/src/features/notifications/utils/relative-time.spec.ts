import { describe, expect, it } from 'vitest';
import { relativeTime, unreadBadge } from './relative-time';

const NOW = new Date('2026-12-03T15:00:00Z');

describe('relativeTime', () => {
  it('minutos, horas, dias e a data depois de uma semana', () => {
    expect(relativeTime('2026-12-03T14:59:30Z', NOW)).toBe('agora');
    expect(relativeTime('2026-12-03T14:55:00Z', NOW)).toBe('há 5 min');
    expect(relativeTime('2026-12-03T12:00:00Z', NOW)).toBe('há 3 h');
    expect(relativeTime('2026-12-02T12:00:00Z', NOW)).toBe('ontem');
    expect(relativeTime('2026-11-30T15:00:00Z', NOW)).toBe('há 3 dias');
    expect(relativeTime('2026-11-20T15:00:00Z', NOW)).toBe('20/11');
  });

  it('relógio do servidor um pouco à frente não vira tempo negativo', () => {
    expect(relativeTime('2026-12-03T15:00:20Z', NOW)).toBe('agora');
  });
});

describe('unreadBadge', () => {
  it('some sem não lidas e limita em 9+', () => {
    expect(unreadBadge(0)).toBeUndefined();
    expect(unreadBadge(3)).toBe('3');
    expect(unreadBadge(12)).toBe('9+');
  });
});
