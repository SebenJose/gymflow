import type { SubscriptionStatus } from '../schemas/subscription-schema';

export const STATUS_CHANGED_TITLE: Record<SubscriptionStatus, string> = {
  active: 'Matrícula reativada',
  suspended: 'Matrícula suspensa',
  cancelled: 'Matrícula cancelada',
};
