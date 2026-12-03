import { quotePlanChange } from './plan-change-billing.js';

describe('quotePlanChange', () => {
  it('cobra a diferença dos dias que faltam no próximo vencimento (upgrade)', () => {
    // Mês de 05/11 a 05/12 (30 dias); faltam 20.
    expect(
      quotePlanChange('2026-08-05', '2026-11-15', { currentCents: 14990, newCents: 21990 }),
    ).toEqual({ nextDueDate: '2026-12-05', prorationCents: 4667, firstInvoiceCents: 26657 });
  });

  it('dá desconto no downgrade', () => {
    expect(
      quotePlanChange('2026-08-05', '2026-11-15', { currentCents: 14990, newCents: 8990 }),
    ).toEqual({ nextDueDate: '2026-12-05', prorationCents: -4000, firstInvoiceCents: 4990 });
  });

  it('no dia do vencimento acerta o mês inteiro que começa', () => {
    expect(
      quotePlanChange('2026-08-05', '2026-11-05', { currentCents: 10000, newCents: 13000 }),
    ).toMatchObject({ nextDueDate: '2026-12-05', prorationCents: 3000 });
  });

  it('nunca deixa a primeira mensalidade negativa', () => {
    expect(
      quotePlanChange('2026-08-05', '2026-11-06', { currentCents: 30000, newCents: 5000 }),
    ).toMatchObject({ firstInvoiceCents: 0 });
  });

  it('segue o calendário da matrícula em meses curtos (31/01 → 28/02)', () => {
    expect(
      quotePlanChange('2026-01-31', '2026-02-14', { currentCents: 10000, newCents: 12800 }),
    ).toEqual({ nextDueDate: '2026-02-28', prorationCents: 1400, firstInvoiceCents: 14200 });
  });
});
