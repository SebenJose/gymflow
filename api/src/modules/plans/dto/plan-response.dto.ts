import type { Plan } from '../entities/plan.entity.js';
import type { PlanStatus } from '../plan-status.js';

export class PlanResponseDto {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly monthlyPriceCents: number;
  readonly durationMonths: number;
  readonly status: PlanStatus;
  readonly benefits: string[];
  readonly isFeatured: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(plan: Plan) {
    this.id = plan.id;
    this.name = plan.name;
    this.description = plan.description;
    this.monthlyPriceCents = plan.monthlyPriceCents;
    this.durationMonths = plan.durationMonths;
    this.status = plan.status;
    this.benefits = plan.benefits;
    this.isFeatured = plan.isFeatured;
    this.createdAt = plan.createdAt;
    this.updatedAt = plan.updatedAt;
  }
}
