import type { PlanChangePreview } from '../subscription-changes.service.js';

type PlanPrice = { id: string; name: string; monthlyPriceCents: number };

/** Prévia da troca: preços, próximo vencimento e a diferença proporcional cobrada nele. */
export class PlanChangePreviewResponseDto {
  readonly currentPlan: PlanPrice;
  readonly newPlan: PlanPrice;
  readonly nextDueDate: string;
  readonly prorationCents: number;
  readonly firstInvoiceCents: number;

  constructor({ current, plan, quote }: PlanChangePreview) {
    this.currentPlan = {
      id: current.plan.id,
      name: current.plan.name,
      monthlyPriceCents: current.monthlyPriceCents,
    };
    this.newPlan = { id: plan.id, name: plan.name, monthlyPriceCents: plan.monthlyPriceCents };
    this.nextDueDate = quote.nextDueDate;
    this.prorationCents = quote.prorationCents;
    this.firstInvoiceCents = quote.firstInvoiceCents;
  }
}
