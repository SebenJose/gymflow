import { z } from 'zod';

const notificationSchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string(),
  body: z.string(),
  // Tela que a notificação abre; null quando não leva a lugar nenhum.
  link: z.string().nullable(),
  readAt: z.string().nullable(),
  createdAt: z.string(),
});

// GET /notifications: as 20 mais recentes e o total de não lidas (que pode passar das listadas).
export const notificationListSchema = z.object({
  items: z.array(notificationSchema),
  unreadCount: z.number(),
});

export type AppNotification = z.infer<typeof notificationSchema>;
export type NotificationList = z.infer<typeof notificationListSchema>;
