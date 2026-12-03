import type { SubscriptionPage } from '../subscriptions.service.js';
import { AdminSubscriptionResponseDto } from './admin-subscription-response.dto.js';

export class SubscriptionPageResponseDto {
  readonly items: AdminSubscriptionResponseDto[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;

  constructor({ items, total }: SubscriptionPage, page: number, pageSize: number) {
    this.items = items.map((item) => new AdminSubscriptionResponseDto(item));
    this.total = total;
    this.page = page;
    this.pageSize = pageSize;
  }
}
