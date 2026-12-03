import { billingCutoffs, situationOf, SubscriptionSituation } from './subscription-situation.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';

describe('situationOf', () => {
  // Hoje é 2026-03-31; a tolerância de 30 dias corta em 2026-03-01.
  const cutoffs = billingCutoffs('2026-03-31');
  const pendingOn = (dueDate: string): { status: InvoiceStatus; dueDate: string } => ({
    status: InvoiceStatus.Pending,
    dueDate,
  });

  it('calcula o corte da tolerância', () => {
    expect(cutoffs).toEqual({ today: '2026-03-31', overdueBefore: '2026-03-01' });
  });

  it('cancelada é cancelada, mesmo com mensalidade vencida', () => {
    const invoices = [pendingOn('2026-01-01')];
    expect(situationOf({ status: SubscriptionStatus.Cancelled, invoices }, cutoffs)).toBe(
      SubscriptionSituation.Cancelled,
    );
  });

  it('sem mensalidade vencida, segue a situação da matrícula', () => {
    const invoices = [
      pendingOn('2026-03-31'),
      { status: InvoiceStatus.Paid, dueDate: '2026-01-31' },
    ];
    expect(situationOf({ status: SubscriptionStatus.Active, invoices }, cutoffs)).toBe(
      SubscriptionSituation.Active,
    );
    expect(situationOf({ status: SubscriptionStatus.Suspended, invoices }, cutoffs)).toBe(
      SubscriptionSituation.Suspended,
    );
  });

  it('vencida há até 30 dias é pendente', () => {
    for (const dueDate of ['2026-03-30', '2026-03-01']) {
      expect(
        situationOf({ status: SubscriptionStatus.Active, invoices: [pendingOn(dueDate)] }, cutoffs),
      ).toBe(SubscriptionSituation.Pending);
    }
  });

  it('vencida há mais de 30 dias é inadimplente, também se suspensa', () => {
    const invoices = [pendingOn('2026-02-28'), pendingOn('2026-03-30')];
    expect(situationOf({ status: SubscriptionStatus.Active, invoices }, cutoffs)).toBe(
      SubscriptionSituation.Overdue,
    );
    expect(situationOf({ status: SubscriptionStatus.Suspended, invoices }, cutoffs)).toBe(
      SubscriptionSituation.Overdue,
    );
  });

  it('mensalidade cancelada não conta como vencida', () => {
    const invoices = [{ status: InvoiceStatus.Cancelled, dueDate: '2026-01-01' }];
    expect(situationOf({ status: SubscriptionStatus.Active, invoices }, cutoffs)).toBe(
      SubscriptionSituation.Active,
    );
  });
});
