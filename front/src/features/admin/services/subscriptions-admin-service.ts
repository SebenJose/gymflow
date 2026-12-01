import { api } from '@/lib/api-client';
import {
  adminInvoiceSchema,
  adminSubscriptionListSchema,
  adminSubscriptionSchema,
  type AdminInvoice,
  type AdminSubscription,
  type SubscriptionStatus,
  type SubscriptionStatusFilter,
} from '../schemas/subscription-schema';

const SUBSCRIPTIONS_PATH = '/subscriptions';
const INVOICES_PATH = '/invoices';

export function listSubscriptions(filter: SubscriptionStatusFilter): Promise<AdminSubscription[]> {
  return api.get(SUBSCRIPTIONS_PATH, adminSubscriptionListSchema, {
    status: filter === 'all' ? undefined : filter,
  });
}

export function changeSubscriptionStatus(
  subscriptionId: string,
  status: SubscriptionStatus,
): Promise<AdminSubscription> {
  return api.patch(
    `${SUBSCRIPTIONS_PATH}/${encodeURIComponent(subscriptionId)}/status`,
    adminSubscriptionSchema,
    { status },
  );
}

export function payInvoice(invoiceId: string): Promise<AdminInvoice> {
  return api.patch(`${INVOICES_PATH}/${encodeURIComponent(invoiceId)}/pay`, adminInvoiceSchema);
}
