import { describe, expect, it } from 'vitest';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { toRowView } from './subscription-row-view';

const subscription = (invoices: AdminSubscription['invoices']): AdminSubscription => ({
  id: 's1',
  status: 'active',
  situation: 'active',
  startDate: '2024-03-15',
  endDate: '2025-03-15',
  monthlyPriceCents: 14990,
  plan: { id: 'p1', name: 'Performance', durationMonths: 12 },
  student: { id: 'u1', name: 'Mariana Lopes', email: 'mariana@gymflow.dev', cpf: null },
  unit: { id: 'un1', name: 'Unidade Principal' },
  invoices,
  createdAt: '2024-03-15T10:00:00.000Z',
  accessUntil: null,
});

const invoice = (
  dueDate: string,
  status: 'pending' | 'paid' = 'pending',
): AdminSubscription['invoices'][number] => ({
  id: `i-${dueDate}`,
  subscriptionId: 's1',
  dueDate,
  amountCents: 14990,
  status,
  paidAt: null,
});

describe('toRowView', () => {
  it('mostra o mês de início e a próxima mensalidade pendente', () => {
    const view = toRowView(
      subscription([invoice('2026-11-05', 'paid'), invoice('2026-12-05'), invoice('2027-01-05')]),
      '2026-12-03',
    );

    expect(view).toMatchObject({ since: '03/2024', dueDate: '05/12', isLate: false });
    expect(view.amount).toMatch(/149,90/);
    expect(view.nextInvoice?.dueDate).toBe('2026-12-05');
  });

  it('marca o atraso quando a pendente já venceu', () => {
    expect(toRowView(subscription([invoice('2026-11-20')]), '2026-12-03').isLate).toBe(true);
  });

  it('sem mensalidade pendente, vencimento e valor ficam com traço', () => {
    const view = toRowView(subscription([invoice('2026-11-05', 'paid')]), '2026-12-03');

    expect(view).toMatchObject({ dueDate: '—', amount: '—', isLate: false });
    expect(view.nextInvoice).toBeUndefined();
  });
});
