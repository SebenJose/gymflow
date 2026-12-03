import { describe, expect, it } from 'vitest';
import {
  SUBSCRIBERS_UNKNOWN,
  subscribersLabel,
  subscribersSummary,
  toSubscriberCounts,
} from './plan-subscribers';

describe('subscribersLabel', () => {
  const counts = toSubscriberCounts([{ planId: 'p1', activeSubscribers: 638 }]);

  it('mostra a contagem do plano', () => {
    expect(subscribersLabel(counts, 'p1')).toBe('638');
  });

  it('plano fora da lista da API tem zero assinantes', () => {
    expect(subscribersLabel(counts, 'p2')).toBe('0');
  });

  it('sem contagem carregada, mostra o traço', () => {
    expect(subscribersLabel(undefined, 'p1')).toBe(SUBSCRIBERS_UNKNOWN);
  });
});

describe('subscribersSummary', () => {
  it('usa o singular só para um assinante', () => {
    expect(subscribersSummary('1')).toBe('1 assinante');
    expect(subscribersSummary('0')).toBe('0 assinantes');
    expect(subscribersSummary('638')).toBe('638 assinantes');
  });
});
