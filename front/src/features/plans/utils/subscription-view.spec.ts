import { describe, expect, it } from 'vitest';
import type { Subscription } from '../schemas/plan-schema';
import { getNextPendingInvoice } from './subscription-view';

type Invoice = Subscription['invoices'][number];

function makeInvoice(overrides: Partial<Invoice>): Invoice {
  return {
    id: 'inv-1',
    subscriptionId: 'sub-1',
    dueDate: '2026-03-10',
    amountCents: 14990,
    status: 'pending',
    paidAt: null,
    ...overrides,
  };
}

describe('getNextPendingInvoice', () => {
  it('não devolve nada quando não há mensalidade pendente', () => {
    const invoices = [makeInvoice({ id: 'paga', status: 'paid' })];
    expect(getNextPendingInvoice(invoices, '2026-03-10')).toBeUndefined();
  });

  it('devolve a primeira pendente, que é a próxima por vencimento', () => {
    const invoices = [
      makeInvoice({ id: 'paga', dueDate: '2026-02-10', status: 'paid' }),
      makeInvoice({ id: 'proxima', dueDate: '2026-03-20' }),
      makeInvoice({ id: 'depois', dueDate: '2026-04-20' }),
    ];
    expect(getNextPendingInvoice(invoices, '2026-03-10')?.invoice.id).toBe('proxima');
  });

  it('ignora mensalidades pagas e canceladas antes da pendente', () => {
    const invoices = [
      makeInvoice({ id: 'cancelada', dueDate: '2026-01-10', status: 'cancelled' }),
      makeInvoice({ id: 'paga', dueDate: '2026-02-10', status: 'paid' }),
      makeInvoice({ id: 'pendente', dueDate: '2026-03-20' }),
    ];
    expect(getNextPendingInvoice(invoices, '2026-03-10')?.invoice.id).toBe('pendente');
  });

  it('vencer hoje ainda não é atraso', () => {
    const invoices = [makeInvoice({ dueDate: '2026-03-10' })];
    expect(getNextPendingInvoice(invoices, '2026-03-10')?.isOverdue).toBe(false);
  });

  it('pendente com vencimento anterior a hoje é atraso', () => {
    const invoices = [makeInvoice({ dueDate: '2026-03-09' })];
    expect(getNextPendingInvoice(invoices, '2026-03-10')?.isOverdue).toBe(true);
  });

  it('sem a data de hoje nunca marca como atrasada', () => {
    const invoices = [makeInvoice({ dueDate: '2020-01-01' })];
    expect(getNextPendingInvoice(invoices, null)?.isOverdue).toBe(false);
  });
});
