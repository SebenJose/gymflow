import type { SubscriptionSummary } from '../subscriptions.repository.js';

/** Cartões do topo da tela de matrículas. */
export class SubscriptionSummaryResponseDto {
  readonly active: number;
  readonly pending: number;
  readonly overdue: number;
  /** Canceladas nos últimos 30 dias. */
  readonly cancelledRecently: number;

  constructor({ active, pending, overdue, cancelledRecently }: SubscriptionSummary) {
    this.active = active;
    this.pending = pending;
    this.overdue = overdue;
    this.cancelledRecently = cancelledRecently;
  }
}
