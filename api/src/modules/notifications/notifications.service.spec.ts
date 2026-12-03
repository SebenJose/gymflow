import { NotFoundException } from '@nestjs/common';
import type { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { NotificationMessage } from './entities/notification.entity.js';
import { NotificationType } from './notification-type.js';
import type { NotificationsRepository } from './notifications.repository.js';
import { NotificationsService } from './notifications.service.js';

describe('NotificationsService', () => {
  const repository = {
    insert: vi.fn<NotificationsRepository['insert']>(),
    findActiveAdminIds: vi.fn<NotificationsRepository['findActiveAdminIds']>(),
    findReminderInvoices: vi.fn<NotificationsRepository['findReminderInvoices']>(),
    findRecent: vi.fn<NotificationsRepository['findRecent']>(),
    countUnread: vi.fn<NotificationsRepository['countUnread']>(),
    exists: vi.fn<NotificationsRepository['exists']>(),
    markRead: vi.fn<NotificationsRepository['markRead']>(),
  };
  const now = new Date('2026-12-03T15:00:00Z');
  const clock: Clock = { now: () => now, today: () => '2026-12-03' };
  // Mock parcial: o service só usa os métodos acima.
  const service = new NotificationsService(repository as unknown as NotificationsRepository, clock);
  const student: AuthUser = { id: 's1', role: UserRole.Student };
  const admin: AuthUser = { id: 'a1', role: UserRole.Admin };
  const message: NotificationMessage = {
    type: NotificationType.SubscriptionCreated,
    title: 'Nova matrícula',
    body: 'Ana contratou o plano Mensal.',
    link: '/admin/matriculas',
  };

  beforeEach(() => {
    vi.resetAllMocks();
    repository.findRecent.mockResolvedValue([]);
    repository.countUnread.mockResolvedValue(0);
  });

  it('avisa cada admin ativo', async () => {
    repository.findActiveAdminIds.mockResolvedValue(['a1', 'a2']);

    await service.notifyAdmins(message);

    expect(repository.insert).toHaveBeenCalledWith(['a1', 'a2'], message);
  });

  it('falha ao gravar não propaga: a ação que gerou o aviso já foi concluída', async () => {
    repository.insert.mockRejectedValue(new Error('banco fora'));

    await expect(service.notifyUser('s1', message)).resolves.toBeUndefined();
  });

  it('o aluno recebe os lembretes de mensalidade antes da lista; o admin não', async () => {
    repository.findReminderInvoices.mockResolvedValue([
      { id: 'i1', dueDate: '2026-12-05', amountCents: 14990 },
    ]);

    await service.list(student);
    expect(repository.findReminderInvoices).toHaveBeenCalledWith('s1', '2026-12-06');
    expect(repository.insert).toHaveBeenCalledWith(
      ['s1'],
      expect.objectContaining({ dedupeKey: 'invoice-due-soon:i1' }),
    );

    repository.insert.mockClear();
    await service.list(admin);
    expect(repository.insert).not.toHaveBeenCalled();
    expect(repository.findRecent).toHaveBeenLastCalledWith('a1', 20);
  });

  it('marcar como lida: 404 para notificação de outro usuário', async () => {
    repository.exists.mockResolvedValue(false);
    await expect(service.markRead(student, 'n1')).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.markRead).not.toHaveBeenCalled();

    repository.exists.mockResolvedValue(true);
    await service.markRead(student, 'n1');
    expect(repository.markRead).toHaveBeenCalledWith('s1', now, 'n1');
  });
});
