import type { ModalityOccupancy } from '../occupancy.js';
import type { RevenueTotals, SubscriptionCounts } from '../reports.repository.js';
import type { InvoiceSituation, Overview, UpcomingInvoice } from '../reports.service.js';

export class UpcomingInvoiceResponseDto {
  readonly id: string;
  readonly subscriptionId: string;
  readonly studentName: string;
  readonly planName: string;
  readonly dueDate: string;
  readonly amountCents: number;
  readonly situation: InvoiceSituation;

  constructor({ invoice, situation }: UpcomingInvoice) {
    this.id = invoice.id;
    this.subscriptionId = invoice.subscriptionId;
    this.studentName = invoice.subscription.student.name;
    this.planName = invoice.subscription.plan.name;
    this.dueDate = invoice.dueDate;
    this.amountCents = invoice.amountCents;
    this.situation = situation;
  }
}

export class OccupancyResponseDto {
  readonly averagePercent: number | null;
  readonly modalities: ModalityOccupancy[];
  readonly tip: string | null;

  constructor({ averagePercent, modalities, tip }: Overview['occupancy']) {
    this.averagePercent = averagePercent;
    this.modalities = modalities.map(({ name, percent }) => ({ name, percent }));
    this.tip = tip;
  }
}

/** Visão geral do admin (tela 13): KPIs com o mês anterior para as tendências. */
export class OverviewResponseDto {
  readonly month: string;
  readonly subscriptions: SubscriptionCounts;
  readonly revenue: RevenueTotals;
  readonly occupancy: OccupancyResponseDto;
  readonly upcomingInvoices: UpcomingInvoiceResponseDto[];

  constructor({ month, subscriptions, revenue, occupancy, upcomingInvoices }: Overview) {
    this.month = month;
    this.subscriptions = { ...subscriptions };
    this.revenue = { ...revenue };
    this.occupancy = new OccupancyResponseDto(occupancy);
    this.upcomingInvoices = upcomingInvoices.map((item) => new UpcomingInvoiceResponseDto(item));
  }
}
