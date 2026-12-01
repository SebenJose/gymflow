import type { SubscriptionStatus } from '../schemas/subscription-schema';

// Identifica a ação em andamento: a tela desabilita os botões e a linha só recebe o foco certo.
export function statusActionKey(subscriptionId: string, status: SubscriptionStatus): string {
  return `status:${subscriptionId}:${status}`;
}

export function payActionKey(invoiceId: string): string {
  return `pay:${invoiceId}`;
}
