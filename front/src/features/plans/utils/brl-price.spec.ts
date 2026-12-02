import { describe, expect, it } from 'vitest';
import { centsToPriceInput, MAX_PLAN_PRICE_CENTS, parseBrlToCents } from './brl-price';

describe('parseBrlToCents', () => {
  it('converte valores com vírgula decimal para centavos', () => {
    expect(parseBrlToCents('149,90')).toBe(14990);
    expect(parseBrlToCents('0,5')).toBe(50);
  });

  it('aceita separador de milhar pt-BR', () => {
    expect(parseBrlToCents('1.290,5')).toBe(129050);
  });

  it('aceita o prefixo R$ e espaços', () => {
    expect(parseBrlToCents('R$ 99')).toBe(9900);
  });

  it('recusa ponto decimal sem grupo de milhar', () => {
    expect(parseBrlToCents('149.90')).toBeUndefined();
  });

  it('recusa texto vazio, não numérico, negativo e com três casas decimais', () => {
    expect(parseBrlToCents('')).toBeUndefined();
    expect(parseBrlToCents('abc')).toBeUndefined();
    expect(parseBrlToCents('-1')).toBeUndefined();
    expect(parseBrlToCents('1,234')).toBeUndefined();
  });

  it('recusa valor acima do máximo que o banco aceita', () => {
    expect(parseBrlToCents('21.474.836,48')).toBeUndefined();
  });

  it('aceita exatamente o máximo', () => {
    expect(parseBrlToCents('21.474.836,47')).toBe(MAX_PLAN_PRICE_CENTS);
  });
});

describe('centsToPriceInput', () => {
  it('formata centavos no padrão pt-BR', () => {
    expect(centsToPriceInput(129050)).toBe('1.290,50');
  });

  it('volta ao mesmo valor quando o texto é lido de novo pelo parser', () => {
    for (const cents of [0, 50, 14990, 129050, MAX_PLAN_PRICE_CENTS]) {
      expect(parseBrlToCents(centsToPriceInput(cents))).toBe(cents);
    }
  });
});
