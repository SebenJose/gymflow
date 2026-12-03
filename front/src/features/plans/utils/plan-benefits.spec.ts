import { describe, expect, it } from 'vitest';
import { formatBenefits, parseBenefits } from './plan-benefits';

describe('parseBenefits', () => {
  it('usa uma linha por benefício, sem espaços sobrando nem linhas vazias', () => {
    expect(parseBenefits('  Musculação ilimitada \n\nAulas coletivas\n  ')).toEqual([
      'Musculação ilimitada',
      'Aulas coletivas',
    ]);
  });

  it('volta ao texto do formulário', () => {
    expect(parseBenefits(formatBenefits(['A', 'B']))).toEqual(['A', 'B']);
  });
});
