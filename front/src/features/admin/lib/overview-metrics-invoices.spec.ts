import { describe, expect, it } from 'vitest';
import type { AdminInvoice, AdminSubscription } from '../schemas/subscription-schema';
import { getUpcomingInvoices } from './overview-metrics';

const TODAY = '2026-03-10';

function makeInvoice(overrides: Partial<AdminInvoice>): AdminInvoice {
  return {
    id: 'inv-1',
    subscriptionId: 'sub-1',
    dueDate: TODAY,
    amountCents: 10000,
    status: 'pending',
    paidAt: null,
    ...overrides,
  };
}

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

describe('getUpcomingInvoices: janela e situação', () => {
  const subscription = makeSubscription({
    invoices: [
      makeInvoice({ id: 'edge', dueDate: '2026-03-17' }),
      makeInvoice({ id: 'after-window', dueDate: '2026-03-18' }),
      makeInvoice({ id: 'today', dueDate: TODAY }),
      makeInvoice({ id: 'late', dueDate: '2026-03-01' }),
      makeInvoice({ id: 'paid-late', dueDate: '2026-03-01', status: 'paid' }),
      makeInvoice({ id: 'cancelled', dueDate: '2026-03-12', status: 'cancelled' }),
    ],
  });

  it('inclui até 7 dias à frente, a pendente atrasada e a que vence hoje', () => {
    const ids = getUpcomingInvoices([subscription], TODAY).map((item) => item.id);
    expect(ids).toEqual(['late', 'today', 'edge']);
  });

  it('não inclui pagas vencidas nem canceladas', () => {
    const ids = getUpcomingInvoices([subscription], TODAY).map((item) => item.id);
    expect(ids).not.toContain('paid-late');
    expect(ids).not.toContain('cancelled');
  });

  it('marca a pendente vencida como inadimplente e a futura como pendente', () => {
    const byId = new Map(
      getUpcomingInvoices([subscription], TODAY).map((item): [string, string] => [
        item.id,
        item.situation.label,
      ]),
    );
    expect(byId.get('late')).toBe('Inadimplente');
    expect(byId.get('edge')).toBe('Pendente');
  });
});

describe('getUpcomingInvoices: matrículas e ordenação', () => {
  it('exclui as mensalidades de matrículas canceladas', () => {
    const cancelled = makeSubscription({
      status: 'cancelled',
      invoices: [makeInvoice({ id: 'de-cancelada', dueDate: '2026-03-12' })],
    });
    expect(getUpcomingInvoices([cancelled], TODAY)).toEqual([]);
  });

  it('ordena pela data de vencimento, independentemente da ordem das matrículas', () => {
    const later = makeSubscription({
      id: 'sub-b',
      student: { id: 'stu-2', name: 'Bruno Lima', email: 'bruno@example.com', cpf: null },
      invoices: [makeInvoice({ id: 'b', subscriptionId: 'sub-b', dueDate: '2026-03-15' })],
    });
    const earlier = makeSubscription({
      id: 'sub-a',
      invoices: [makeInvoice({ id: 'a', subscriptionId: 'sub-a', dueDate: '2026-03-11' })],
    });
    const ids = getUpcomingInvoices([later, earlier], TODAY).map((item) => item.id);
    expect(ids).toEqual(['a', 'b']);
  });
});
