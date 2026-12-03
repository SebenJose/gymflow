import { describe, expect, it } from 'vitest';
import type { Plan, Subscription } from '../schemas/plan-schema';
import { accessUntilIfCancelled, changeBlockOf, planAction, signedAmount } from './plan-change';

const plan = (name: string, monthlyPriceCents: number): Plan => ({
  id: name,
  name,
  description: null,
  monthlyPriceCents,
  durationMonths: 12,
  status: 'active',
  benefits: [],
  isFeatured: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

const subscription = (dueDates: string[]): Subscription => ({
  id: 's1',
  status: 'active',
  startDate: '2026-08-05',
  endDate: '2027-08-05',
  monthlyPriceCents: 14990,
  plan: { id: 'p1', name: 'Performance', durationMonths: 12 },
  invoices: dueDates.map((dueDate, index) => ({
    id: `i${index}`,
    subscriptionId: 's1',
    dueDate,
    amountCents: 14990,
    status: 'pending',
    paidAt: null,
  })),
  createdAt: '2026-08-05T10:00:00.000Z',
  accessUntil: null,
});

describe('planAction', () => {
  it('sem plano atual, contrata', () => {
    expect(planAction(plan('Essencial', 8990), undefined)).toEqual({
      label: 'Contratar',
      variant: 'primary',
    });
  });

  it('plano mais caro é upgrade; mais barato ou igual, "Mudar para"', () => {
    expect(planAction(plan('Integral', 21990), 14990).label).toBe('Fazer upgrade');
    expect(planAction(plan('Essencial', 8990), 14990)).toEqual({
      label: 'Mudar para Essencial',
      variant: 'secondary',
    });
  });
});

describe('accessUntilIfCancelled', () => {
  it('vai até a véspera do próximo vencimento', () => {
    expect(
      accessUntilIfCancelled(
        subscription(['2026-11-05', '2026-12-05', '2027-01-05']),
        '2026-11-15',
      ),
    ).toBe('2026-12-04');
  });

  it('no dia do vencimento, o próximo é o do mês seguinte', () => {
    expect(accessUntilIfCancelled(subscription(['2026-11-05', '2026-12-05']), '2026-11-05')).toBe(
      '2026-12-04',
    );
  });

  it('sem vencimento futuro, vai até a véspera do fim da vigência', () => {
    expect(accessUntilIfCancelled(subscription(['2026-11-05']), '2026-11-15')).toBe('2027-08-04');
  });
});

describe('signedAmount', () => {
  const format = (cents: number): string => (cents / 100).toFixed(2);

  it('põe o sinal da diferença', () => {
    expect(signedAmount(4667, format)).toBe('+46.67');
    expect(signedAmount(-4000, format)).toBe('−40.00');
    expect(signedAmount(0, format)).toBe('0.00');
  });
});

describe('changeBlockOf', () => {
  it('suspensa ou com mensalidade vencida bloqueia; em dia, não', () => {
    const current = subscription(['2026-11-05', '2026-12-05']);
    expect(changeBlockOf(current, '2026-11-05')).toBeUndefined();
    expect(changeBlockOf(current, '2026-11-06')).toBe('late');
    expect(changeBlockOf({ ...current, status: 'suspended' }, '2026-11-01')).toBe('suspended');
    expect(changeBlockOf(current, null)).toBeUndefined();
  });
});
