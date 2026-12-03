import { describe, expect, it } from 'vitest';
import type { UpcomingInvoice } from '../schemas/overview-schema';
import {
  delinquencyTrend,
  formatRevenue,
  isLate,
  monthLabel,
  newSubscriptionsTrend,
  revenueTrend,
  toUpcomingInvoicesCsv,
} from './overview-view';

const invoice = (overrides: Partial<UpcomingInvoice>): UpcomingInvoice => ({
  id: 'i1',
  subscriptionId: 's1',
  studentName: 'Rafael Oliveira',
  planName: 'Performance',
  dueDate: '2026-11-27',
  amountCents: 14990,
  situation: 'pending',
  ...overrides,
});

describe('overview-view', () => {
  it('abrevia a receita a partir de R$ 10 mil', () => {
    expect(formatRevenue(18_430_000)).toBe('R$ 184,3 mil');
    expect(formatRevenue(999_000)).toBe('R$ 9.990,00');
  });

  it('nomeia o mês e o anterior', () => {
    expect(monthLabel('2026-11')).toBe('novembro de 2026');
    expect(monthLabel('2026-01', -1, false)).toBe('dezembro');
  });

  it('tendência de matrículas novas', () => {
    expect(newSubscriptionsTrend(38)).toEqual({ text: '+38 este mês', tone: 'up' });
    expect(newSubscriptionsTrend(0).tone).toBe('neutral');
  });

  it('receita comparada com o mês anterior', () => {
    expect(revenueTrend(10_620, 10_000, '2026-11')).toEqual({
      text: '+6,2% vs. outubro',
      tone: 'up',
    });
    expect(revenueTrend(9_000, 10_000, '2026-11')).toEqual({
      text: '−10% vs. outubro',
      tone: 'down',
    });
    expect(revenueTrend(10_000, 10_000, '2026-11')?.tone).toBe('neutral');
    expect(revenueTrend(10_000, 0, '2026-11')).toBeUndefined();
  });

  it('inadimplentes em percentual das matrículas abertas', () => {
    expect(delinquencyTrend(36, 1284)).toEqual({ text: '2,8% das matrículas', tone: 'down' });
    expect(delinquencyTrend(0, 10)?.tone).toBe('neutral');
    expect(delinquencyTrend(0, 0)).toBeUndefined();
  });

  it('data em atraso só para mensalidade não paga já vencida', () => {
    expect(isLate(invoice({ dueDate: '2026-11-20' }), '2026-11-26')).toBe(true);
    expect(isLate(invoice({ dueDate: '2026-11-20', situation: 'paid' }), '2026-11-26')).toBe(false);
    expect(isLate(invoice({}), '2026-11-26')).toBe(false);
  });

  it('CSV das mensalidades a receber', () => {
    expect(toUpcomingInvoicesCsv([invoice({ situation: 'overdue' })]).split('\r\n')).toEqual([
      'Aluno;Plano;Vencimento;Valor;Situação',
      'Rafael Oliveira;Performance;27/11/2026;R$ 149,90;Inadimplente',
    ]);
  });
});
