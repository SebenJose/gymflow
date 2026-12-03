import type { ClassifiedSubscription } from '../subscriptions.service.js';
import type { SubscriptionSituation } from '../subscription-situation.js';
import { SubscriptionResponseDto } from './subscription-response.dto.js';

/** Matrícula na visão do admin: com a situação derivada das mensalidades. */
export class AdminSubscriptionResponseDto extends SubscriptionResponseDto {
  readonly situation: SubscriptionSituation;

  constructor({ subscription, situation }: ClassifiedSubscription) {
    super(subscription);
    this.situation = situation;
  }
}
