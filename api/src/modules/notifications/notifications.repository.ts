import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In, IsNull, LessThanOrEqual, type Repository } from 'typeorm';
import { UserRole } from '../../common/types/user-role.js';
import { Invoice } from '../subscriptions/entities/invoice.entity.js';
import { InvoiceStatus, SubscriptionStatus } from '../subscriptions/subscription-status.js';
import { User } from '../users/entities/user.entity.js';
import { Notification, type NotificationMessage } from './entities/notification.entity.js';
import type { ReminderInvoice } from './invoice-reminders.js';

@Injectable()
export class NotificationsRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  private get notifications(): Repository<Notification> {
    return this.dataSource.getRepository(Notification);
  }

  /** Grava uma notificação por destinatário; lembrete já gravado (mesma chave) é ignorado. */
  async insert(recipientIds: readonly string[], message: NotificationMessage): Promise<void> {
    if (recipientIds.length === 0) return;
    await this.notifications
      .createQueryBuilder()
      .insert()
      .values(
        recipientIds.map((recipientId) => ({
          recipientId,
          type: message.type,
          title: message.title,
          body: message.body,
          link: message.link,
          dedupeKey: message.dedupeKey ?? null,
        })),
      )
      .orIgnore()
      .execute();
  }

  async findActiveAdminIds(): Promise<string[]> {
    const admins = await this.dataSource
      .getRepository(User)
      .find({ select: { id: true }, where: { role: UserRole.Admin, isActive: true } });
    return admins.map(({ id }) => id);
  }

  /** Mensalidades pendentes das matrículas abertas do aluno que vencem até `until`. */
  findReminderInvoices(studentId: string, until: string): Promise<ReminderInvoice[]> {
    return this.dataSource.getRepository(Invoice).find({
      select: { id: true, dueDate: true, amountCents: true },
      where: {
        status: InvoiceStatus.Pending,
        dueDate: LessThanOrEqual(until),
        subscription: {
          studentId,
          status: In([SubscriptionStatus.Active, SubscriptionStatus.Suspended]),
        },
      },
      order: { dueDate: 'ASC' },
    });
  }

  findRecent(recipientId: string, limit: number): Promise<Notification[]> {
    return this.notifications.find({
      where: { recipientId },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: limit,
    });
  }

  countUnread(recipientId: string): Promise<number> {
    return this.notifications.countBy({ recipientId, readAt: IsNull() });
  }

  exists(id: string, recipientId: string): Promise<boolean> {
    return this.notifications.existsBy({ id, recipientId });
  }

  async markRead(recipientId: string, now: Date, id?: string): Promise<void> {
    await this.notifications.update(
      { recipientId, readAt: IsNull(), ...(id === undefined ? {} : { id }) },
      { readAt: now },
    );
  }
}
