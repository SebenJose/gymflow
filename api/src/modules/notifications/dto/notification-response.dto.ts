import type { Notification } from '../entities/notification.entity.js';
import type { NotificationType } from '../notification-type.js';
import type { NotificationList } from '../notifications.service.js';

export class NotificationResponseDto {
  readonly id: string;
  readonly type: NotificationType;
  readonly title: string;
  readonly body: string;
  readonly link: string | null;
  readonly readAt: Date | null;
  readonly createdAt: Date;

  constructor(notification: Notification) {
    this.id = notification.id;
    this.type = notification.type;
    this.title = notification.title;
    this.body = notification.body;
    this.link = notification.link;
    this.readAt = notification.readAt;
    this.createdAt = notification.createdAt;
  }
}

/** O sino: as mais recentes e o total de não lidas (que pode passar das listadas). */
export class NotificationListResponseDto {
  readonly items: NotificationResponseDto[];
  readonly unreadCount: number;

  constructor({ items, unreadCount }: NotificationList) {
    this.items = items.map((item) => new NotificationResponseDto(item));
    this.unreadCount = unreadCount;
  }
}
