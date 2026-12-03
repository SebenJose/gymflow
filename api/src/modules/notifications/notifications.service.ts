import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { Notification, NotificationMessage } from './entities/notification.entity.js';
import { dueSoonUntil, invoiceReminders } from './invoice-reminders.js';
import { NotificationsRepository } from './notifications.repository.js';

/** O sino mostra as mais recentes; as antigas continuam gravadas. */
export const NOTIFICATIONS_LIMIT = 20;
const NOTIFICATION_NOT_FOUND = 'Notificação não encontrada';

export type NotificationList = { items: Notification[]; unreadCount: number };

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly notificationsRepository: NotificationsRepository,
    private readonly clock: Clock,
  ) {}

  /**
   * Avisos são acessórios: se a gravação falhar, a ação que os gerou (já concluída) não volta
   * atrás nem responde erro; a falha fica no log.
   */
  async notifyUser(userId: string, message: NotificationMessage): Promise<void> {
    await this.safely(() => this.notificationsRepository.insert([userId], message));
  }

  async notifyAdmins(message: NotificationMessage): Promise<void> {
    await this.safely(async () => {
      const adminIds = await this.notificationsRepository.findActiveAdminIds();
      await this.notificationsRepository.insert(adminIds, message);
    });
  }

  /** As mais recentes do usuário; para o aluno, grava antes os lembretes de mensalidade do dia. */
  async list(user: AuthUser): Promise<NotificationList> {
    if (user.role === UserRole.Student) {
      await this.syncInvoiceReminders(user.id);
    }
    const [items, unreadCount] = await Promise.all([
      this.notificationsRepository.findRecent(user.id, NOTIFICATIONS_LIMIT),
      this.notificationsRepository.countUnread(user.id),
    ]);
    return { items, unreadCount };
  }

  /** A notificação de outro usuário responde 404, como uma inexistente. */
  async markRead(user: AuthUser, id: string): Promise<void> {
    if (!(await this.notificationsRepository.exists(id, user.id))) {
      throw new NotFoundException(NOTIFICATION_NOT_FOUND);
    }
    await this.notificationsRepository.markRead(user.id, this.clock.now(), id);
  }

  markAllRead(user: AuthUser): Promise<void> {
    return this.notificationsRepository.markRead(user.id, this.clock.now());
  }

  private async syncInvoiceReminders(studentId: string): Promise<void> {
    const today = this.clock.today();
    const invoices = await this.notificationsRepository.findReminderInvoices(
      studentId,
      dueSoonUntil(today),
    );
    for (const reminder of invoiceReminders(invoices, today)) {
      await this.notificationsRepository.insert([studentId], reminder);
    }
  }

  private async safely(write: () => Promise<void>): Promise<void> {
    try {
      await write();
    } catch (error) {
      this.logger.warn(
        `Notificação não gravada: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
