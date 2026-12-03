import { describe, expect, it } from 'vitest';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { pendingInvoicesOf, studentsOf } from './pending-invoices';

type Invoice = AdminSubscription['invoices'][number];

const invoice = (id: string, dueDate: string, status: Invoice['status'] = 'pending'): Invoice => ({
  id,
  subscriptionId: 's',
  dueDate,
  amountCents: 9990,
  status,
  paidAt: null,
});

const subscription = (
  id: string,
  planName: string,
  invoices: Invoice[],
  studentId = 'u1',
): AdminSubscription => ({
  id,
  status: 'active',
  situation: 'active',
  startDate: '2026-01-01',
  endDate: '2026-12-01',
  monthlyPriceCents: 9990,
  plan: { id: `p-${planName}`, name: planName, durationMonths: 12 },
  student: {
    id: studentId,
    name: `Aluno ${studentId}`,
    email: `${studentId}@gymflow.dev`,
    cpf: null,
  },
  unit: { id: 'un1', name: 'Unidade Principal' },
  invoices,
  createdAt: '2026-01-01T10:00:00.000Z',
  accessUntil: null,
});

describe('pendingInvoicesOf', () => {
  it('junta as vencidas de todas as matrículas e a próxima a vencer, em ordem', () => {
    const old = subscription('s1', 'Essencial', [
      invoice('a', '2026-11-05'),
      invoice('b', '2026-10-05', 'paid'),
    ]);
    const current = subscription('s2', 'Performance', [
      invoice('c', '2026-12-10'),
      invoice('e', '2027-01-10'),
      invoice('d', '2026-10-20'),
    ]);

    expect(pendingInvoicesOf([current, old], '2026-12-03')).toEqual([
      { id: 'd', dueDate: '2026-10-20', amountCents: 9990, planName: 'Performance', isLate: true },
      { id: 'a', dueDate: '2026-11-05', amountCents: 9990, planName: 'Essencial', isLate: true },
      { id: 'c', dueDate: '2026-12-10', amountCents: 9990, planName: 'Performance', isLate: false },
    ]);
  });
});

describe('studentsOf', () => {
  it('mostra cada aluno uma vez, na ordem da busca', () => {
    const rows = [
      subscription('s1', 'A', [], 'u2'),
      subscription('s2', 'B', [], 'u1'),
      subscription('s3', 'C', [], 'u2'),
    ];

    expect(studentsOf(rows).map(({ id }) => id)).toEqual(['u2', 'u1']);
  });
});
