import { describe, expect, it } from 'vitest';
import type { OverviewClass } from '../schemas/overview-class-schema';
import type { AdminSubscription } from '../schemas/subscription-schema';
import {
  addDays,
  countActiveSubscriptions,
  countDelinquentSubscriptions,
  getAverageOccupancyPercent,
  getModalityOccupancy,
  getOccupancyRange,
  sumExpectedRevenueCents,
  toPercent,
} from './overview-metrics';

function makeSubscription(overrides: Partial<AdminSubscription>): AdminSubscription {
  return {
    id: 'sub-1',
    status: 'active',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    monthlyPriceCents: 10000,
    plan: { id: 'plan-1', name: 'Mensal', durationMonths: 1 },
    invoices: [],
    createdAt: '2026-01-01T00:00:00Z',
    accessUntil: null,
    student: { id: 'stu-1', name: 'Ana Souza', email: 'ana@example.com', cpf: null },
    unit: { id: 'unit-1', name: 'Unidade Centro' },
    situation: 'active',
    ...overrides,
  };
}

function makeClass(overrides: Partial<OverviewClass>): OverviewClass {
  return { id: 'class-1', name: 'Spinning', capacity: 10, bookedCount: 0, ...overrides };
}

describe('addDays', () => {
  it('vira o mês corretamente', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('vira o ano corretamente', () => {
    expect(addDays('2025-12-31', 1)).toBe('2026-01-01');
  });
});

describe('contagens e receita das matrículas', () => {
  const subscriptions = [
    makeSubscription({ id: 'a', status: 'active', monthlyPriceCents: 10000 }),
    makeSubscription({ id: 'b', status: 'active', monthlyPriceCents: 15000 }),
    makeSubscription({ id: 'c', status: 'suspended', monthlyPriceCents: 5000 }),
    makeSubscription({ id: 'd', status: 'cancelled', monthlyPriceCents: 7000 }),
  ];

  it('conta só as matrículas ativas', () => {
    expect(countActiveSubscriptions(subscriptions)).toBe(2);
  });

  it('soma a receita prevista só das matrículas ativas', () => {
    expect(sumExpectedRevenueCents(subscriptions)).toBe(25000);
  });
});

describe('countDelinquentSubscriptions', () => {
  const today = '2026-03-10';

  it('conta matrículas ativas com mensalidade pendente já vencida', () => {
    const subscriptions = [
      makeSubscription({
        id: 'atrasada',
        invoices: [
          {
            id: 'inv-1',
            subscriptionId: 'atrasada',
            dueDate: '2026-03-09',
            amountCents: 10000,
            status: 'pending',
            paidAt: null,
          },
        ],
      }),
      makeSubscription({
        id: 'vence-hoje',
        invoices: [
          {
            id: 'inv-2',
            subscriptionId: 'vence-hoje',
            dueDate: today,
            amountCents: 10000,
            status: 'pending',
            paidAt: null,
          },
        ],
      }),
      makeSubscription({
        id: 'suspensa',
        status: 'suspended',
        invoices: [
          {
            id: 'inv-3',
            subscriptionId: 'suspensa',
            dueDate: '2026-03-01',
            amountCents: 10000,
            status: 'pending',
            paidAt: null,
          },
        ],
      }),
    ];
    expect(countDelinquentSubscriptions(subscriptions, today)).toBe(1);
  });
});

describe('ocupação', () => {
  it('arredonda o percentual e trata capacidade zero como 0%', () => {
    expect(toPercent(1, 3)).toBe(33);
    expect(toPercent(2, 3)).toBe(67);
    expect(toPercent(5, 0)).toBe(0);
  });

  it('calcula a média ponderada pelas vagas', () => {
    const classes = [
      makeClass({ capacity: 10, bookedCount: 5 }),
      makeClass({ capacity: 10, bookedCount: 10 }),
    ];
    expect(getAverageOccupancyPercent(classes)).toBe(75);
  });

  it('não tem média sem vagas no período', () => {
    expect(getAverageOccupancyPercent([])).toBeUndefined();
    expect(getAverageOccupancyPercent([makeClass({ capacity: 0 })])).toBeUndefined();
  });

  it('agrupa por modalidade e ordena da mais ocupada para a menos', () => {
    const classes = [
      makeClass({ name: 'Yoga', capacity: 10, bookedCount: 5 }),
      makeClass({ name: 'Spinning', capacity: 10, bookedCount: 9 }),
      makeClass({ name: 'Yoga', capacity: 10, bookedCount: 5 }),
      makeClass({ name: 'Pilates', capacity: 10, bookedCount: 5 }),
    ];
    expect(getModalityOccupancy(classes)).toEqual([
      { name: 'Spinning', percent: 90 },
      { name: 'Pilates', percent: 50 },
      { name: 'Yoga', percent: 50 },
    ]);
  });

  it('a janela de ocupação são 7 dias inclusivos terminando hoje', () => {
    expect(getOccupancyRange('2026-03-10')).toEqual({ from: '2026-03-04', to: '2026-03-10' });
  });
});
