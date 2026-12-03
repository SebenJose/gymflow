import type { PlanSubscribers } from '../plans.repository.js';

export class PlanSubscribersResponseDto {
  readonly planId: string;
  readonly activeSubscribers: number;

  constructor({ planId, activeSubscribers }: PlanSubscribers) {
    this.planId = planId;
    this.activeSubscribers = activeSubscribers;
  }
}
