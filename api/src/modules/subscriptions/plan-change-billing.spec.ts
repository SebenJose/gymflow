import type { Invoice } from './entities/invoice.entity.js';
import { hasLateInvoice, hasPrepaidInvoice, quotePlanChange } from './plan-change-billing.js';
import { InvoiceStatus } from './subscription-status.js';

const invoice = (
  dueDate: string,
  amountCents: number,
  status: InvoiceStatus = InvoiceStatus.Pending,
): Invoice => ({ id: dueDate, dueDate, amountCents, status }) as Invoice;

// Matrícula contratada em 05/08, mensalidades no dia 5.
const monthly = (priceCents: number, firstAmount = priceCents): Invoice[] => [
  invoice('2026-08-05', priceCents, InvoiceStatus.Paid),
  invoice('2026-09-05', priceCents, InvoiceStatus.Paid),
  invoice('2026-10-05', priceCents, InvoiceStatus.Paid),
  invoice('2026-11-05', priceCents),
  invoice('2026-12-05', firstAmount),
  invoice('2027-01-05', priceCents),
];

describe('quotePlanChange', () => {
  it('cobra a diferença dos dias que faltam no próximo vencimento (upgrade)', () => {
    // Mês de 05/11 a 05/12 (30 dias); faltam 20.
    expect(
      quotePlanChange({ invoices: monthly(14990), monthlyPriceCents: 14990 }, '2026-11-15', 21990),
    ).toEqual({ nextDueDate: '2026-12-05', prorationCents: 4667, firstInvoiceCents: 26657 });
  });

  it('dá desconto no downgrade', () => {
    expect(
      quotePlanChange({ invoices: monthly(14990), monthlyPriceCents: 14990 }, '2026-11-15', 8990),
    ).toEqual({ nextDueDate: '2026-12-05', prorationCents: -4000, firstInvoiceCents: 4990 });
  });

  it('no dia do vencimento acerta o mês inteiro que começa', () => {
    expect(
      quotePlanChange({ invoices: monthly(10000), monthlyPriceCents: 10000 }, '2026-11-05', 13000),
    ).toMatchObject({ nextDueDate: '2026-12-05', prorationCents: 3000 });
  });

  it('nunca deixa a primeira mensalidade negativa', () => {
    expect(
      quotePlanChange({ invoices: monthly(30000), monthlyPriceCents: 30000 }, '2026-11-06', 5000),
    ).toMatchObject({ firstInvoiceCents: 0 });
  });

  it('segue o calendário da matrícula em meses curtos (31/01 → 28/02)', () => {
    const invoices = [invoice('2026-01-31', 10000), invoice('2026-02-28', 10000)];
    expect(quotePlanChange({ invoices, monthlyPriceCents: 10000 }, '2026-02-14', 12800)).toEqual({
      nextDueDate: '2026-02-28',
      prorationCents: 1400,
      firstInvoiceCents: 14200,
    });
  });

  it('matrícula vinda de troca: os meses seguem o primeiro vencimento, não o dia da troca', () => {
    // Trocada em 03/12; o aluno vence no dia 24. Mês de 24/11 a 24/12; faltam 21 de 30.
    const invoices = [invoice('2026-12-24', 8990), invoice('2027-01-24', 8990)];
    expect(quotePlanChange({ invoices, monthlyPriceCents: 8990 }, '2026-12-03', 11990)).toEqual({
      nextDueDate: '2026-12-24',
      prorationCents: 2100,
      firstInvoiceCents: 14090,
    });
  });

  it('segunda troca no mesmo mês leva o acerto da primeira para a nova mensalidade', () => {
    // A mensalidade de 24/12 tinha 89,90 + 25,00 de acerto da troca anterior.
    const invoices = [invoice('2026-12-24', 11490), invoice('2027-01-24', 8990)];
    expect(
      quotePlanChange({ invoices, monthlyPriceCents: 8990 }, '2026-12-03', 8990 + 3000),
    ).toEqual({
      nextDueDate: '2026-12-24',
      prorationCents: 2100,
      firstInvoiceCents: 11990 + 2100 + 2500,
    });
  });
});

describe('hasPrepaidInvoice', () => {
  it('só conta mensalidade paga que ainda vai vencer', () => {
    expect(hasPrepaidInvoice(monthly(10000), '2026-11-15')).toBe(false);
    const prepaid = [invoice('2026-12-05', 10000, InvoiceStatus.Paid)];
    expect(hasPrepaidInvoice(prepaid, '2026-11-15')).toBe(true);
    expect(hasPrepaidInvoice(prepaid, '2026-12-05')).toBe(false);
  });
});

describe('hasLateInvoice', () => {
  it('só conta mensalidade pendente que já venceu', () => {
    expect(hasLateInvoice(monthly(10000), '2026-11-05')).toBe(false);
    expect(hasLateInvoice(monthly(10000), '2026-11-06')).toBe(true);
    const paid = [invoice('2026-11-05', 10000, InvoiceStatus.Paid)];
    expect(hasLateInvoice(paid, '2026-11-15')).toBe(false);
  });
});
