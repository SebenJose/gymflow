import { z } from 'zod';
import { api } from '@/lib/api-client';
import { notificationListSchema, type NotificationList } from '../schemas/notification-schema';

const NOTIFICATIONS_PATH = '/notifications';

export function listNotifications(): Promise<NotificationList> {
  return api.get(NOTIFICATIONS_PATH, notificationListSchema);
}

export async function markNotificationRead(id: string): Promise<void> {
  await api.patch(`${NOTIFICATIONS_PATH}/${encodeURIComponent(id)}/read`, z.undefined());
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.post(`${NOTIFICATIONS_PATH}/read-all`, z.undefined());
}
