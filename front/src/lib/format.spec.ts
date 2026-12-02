import { describe, expect, it } from 'vitest';
import { formatCents, formatDate, initials } from './format';

describe('formatCents', () => {
  it('formata centavos como moeda BRL com espaço comum', () => {
    expect(formatCents(14990)).toBe('R$ 149,90');
  });
});

describe('formatDate', () => {
  it('não volta um dia ao formatar uma data só de dia', () => {
    expect(formatDate('2026-03-10')).toBe('10/03/2026');
  });
});

describe('initials', () => {
  it('usa a primeira letra do primeiro e do último nome', () => {
    expect(initials('  maria da silva ')).toBe('MS');
  });

  it('usa só a inicial quando há um nome', () => {
    expect(initials('ana')).toBe('A');
  });

  it('devolve vazio para nome vazio', () => {
    expect(initials('   ')).toBe('');
  });
});
