import { Injectable } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { Invoice } from '../subscriptions/entities/invoice.entity.js';
import { type BillingCutoffs, billingCutoffs } from '../subscriptions/subscription-situation.js';
import { InvoiceStatus } from '../subscriptions/subscription-status.js';
import { type OccupancySummary, summarizeOccupancy } from './occupancy.js';
import { monthRange, occupancyPeriod, upcomingWindowEnd } from './overview-period.js';
import {
  ReportsRepository,
  type RevenueTotals,
  type SubscriptionCounts,
} from './reports.repository.js';

/** Situação da mensalidade na lista: inadimplente segue a tolerância da tela de matrículas. */
export type InvoiceSituation = 'paid' | 'pending' | 'overdue';

export type UpcomingInvoice = {
  invoice: Invoice;
  situation: InvoiceSituation;
};

export type Overview = {
  /** Mês de referência das tendências, `YYYY-MM`. */
  month: string;
  subscriptions: SubscriptionCounts;
  revenue: RevenueTotals;
  occupancy: OccupancySummary;
  upcomingInvoices: UpcomingInvoice[];
};

export type OverviewFilter = { unitId?: string | undefined };

export function invoiceSituation(
  invoice: Invoice,
  { overdueBefore }: BillingCutoffs,
): InvoiceSituation {
  if (invoice.status === InvoiceStatus.Paid) return 'paid';
  return invoice.dueDate < overdueBefore ? 'overdue' : 'pending';
}

@Injectable()
export class ReportsService {
  constructor(
    private readonly reportsRepository: ReportsRepository,
    private readonly clock: Clock,
  ) {}

  /** Números da Visão geral do admin, de uma unidade ou de todas. */
  async overview({ unitId }: OverviewFilter): Promise<Overview> {
    const today = this.clock.today();
    const month = monthRange(today);
    const cutoffs = billingCutoffs(today);
    const [subscriptions, revenue, invoices, sessions] = await Promise.all([
      this.reportsRepository.countSubscriptions(unitId, cutoffs, month.start),
      this.reportsRepository.sumRevenue(unitId, month),
      this.reportsRepository.findUpcomingInvoices(unitId, today, upcomingWindowEnd(today)),
      this.reportsRepository.findSessions(unitId, occupancyPeriod(today)),
    ]);
    return {
      month: today.slice(0, 7),
      subscriptions,
      revenue,
      occupancy: summarizeOccupancy(sessions),
      upcomingInvoices: invoices.map((invoice) => ({
        invoice,
        situation: invoiceSituation(invoice, cutoffs),
      })),
    };
  }
}
