import type { Clock } from '../../common/clock/clock.js';
import type { Invoice } from '../subscriptions/entities/invoice.entity.js';
import { billingCutoffs } from '../subscriptions/subscription-situation.js';
import { InvoiceStatus } from '../subscriptions/subscription-status.js';
import type { ReportsRepository } from './reports.repository.js';
import { invoiceSituation, ReportsService } from './reports.service.js';

const invoice = (dueDate: string, status: InvoiceStatus): Invoice =>
  ({ id: dueDate, dueDate, status, amountCents: 9990 }) as Invoice; // fixture parcial

describe('ReportsService', () => {
  const repository = {
    countSubscriptions: vi.fn<ReportsRepository['countSubscriptions']>(),
    sumRevenue: vi.fn<ReportsRepository['sumRevenue']>(),
    findUpcomingInvoices: vi.fn<ReportsRepository['findUpcomingInvoices']>(),
    findSessions: vi.fn<ReportsRepository['findSessions']>(),
  };
  const clock: Clock = { now: () => new Date('2026-12-03T15:00:00Z'), today: () => '2026-12-03' };
  // Mock parcial: o service só usa os métodos acima.
  const service = new ReportsService(repository as unknown as ReportsRepository, clock);
  const counts = { active: 10, open: 11, overdue: 1, newThisMonth: 2 };
  const revenue = { currentMonthCents: 100_000, previousMonthCents: 90_000 };

  beforeEach(() => {
    vi.resetAllMocks();
    repository.countSubscriptions.mockResolvedValue(counts);
    repository.sumRevenue.mockResolvedValue(revenue);
    repository.findUpcomingInvoices.mockResolvedValue([
      invoice('2026-10-20', InvoiceStatus.Pending),
      invoice('2026-12-05', InvoiceStatus.Paid),
    ]);
    repository.findSessions.mockResolvedValue([]);
  });

  it('consulta o mês corrente, as janelas de 7 dias e a unidade pedida', async () => {
    const overview = await service.overview({ unitId: 'u1' });

    expect(repository.countSubscriptions).toHaveBeenCalledWith(
      'u1',
      billingCutoffs('2026-12-03'),
      '2026-12-01',
    );
    expect(repository.sumRevenue).toHaveBeenCalledWith('u1', {
      previousStart: '2026-11-01',
      start: '2026-12-01',
      nextStart: '2027-01-01',
    });
    expect(repository.findUpcomingInvoices).toHaveBeenCalledWith('u1', '2026-12-03', '2026-12-10');
    expect(repository.findSessions).toHaveBeenCalledWith('u1', {
      from: '2026-11-27',
      to: '2026-12-03',
    });
    expect(overview).toMatchObject({ month: '2026-12', subscriptions: counts, revenue });
    expect(overview.upcomingInvoices.map(({ situation }) => situation)).toEqual([
      'overdue',
      'paid',
    ]);
    expect(overview.occupancy).toEqual({ averagePercent: null, modalities: [], tip: null });
  });
});

describe('invoiceSituation', () => {
  const cutoffs = billingCutoffs('2026-12-03');

  it('paga, pendente até 30 dias de atraso e inadimplente depois', () => {
    expect(invoiceSituation(invoice('2026-10-01', InvoiceStatus.Paid), cutoffs)).toBe('paid');
    expect(invoiceSituation(invoice('2026-12-05', InvoiceStatus.Pending), cutoffs)).toBe('pending');
    expect(invoiceSituation(invoice('2026-11-03', InvoiceStatus.Pending), cutoffs)).toBe('pending');
    expect(invoiceSituation(invoice('2026-11-02', InvoiceStatus.Pending), cutoffs)).toBe('overdue');
  });
});
