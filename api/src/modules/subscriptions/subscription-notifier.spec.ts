import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { NotificationType } from '../notifications/notification-type.js';
import type { NotificationsService } from '../notifications/notifications.service.js';
import type { Invoice } from './entities/invoice.entity.js';
import type { Subscription } from './entities/subscription.entity.js';
import { SubscriptionNotifier } from './subscription-notifier.js';
import { SubscriptionStatus } from './subscription-status.js';
import type { SubscriptionsRepository } from './subscriptions.repository.js';

// Fixtures parciais: o notifier só lê os campos abaixo.
const subscription = (planName: string, overrides: Partial<Subscription> = {}): Subscription =>
  ({
    id: 'sub1',
    studentId: 's1',
    status: SubscriptionStatus.Active,
    accessUntil: null,
    student: { name: 'Bruno Costa' },
    plan: { name: planName },
    ...overrides,
  }) as Subscription;

describe('SubscriptionNotifier', () => {
  const notifications = {
    notifyUser: vi.fn<NotificationsService['notifyUser']>(),
    notifyAdmins: vi.fn<NotificationsService['notifyAdmins']>(),
  };
  const repository = { findById: vi.fn<SubscriptionsRepository['findById']>() };
  // Mocks parciais: o notifier só usa os métodos acima.
  const notifier = new SubscriptionNotifier(
    notifications as unknown as NotificationsService,
    repository as unknown as SubscriptionsRepository,
  );
  const admin: AuthUser = { id: 'a1', role: UserRole.Admin };
  const student: AuthUser = { id: 's1', role: UserRole.Student };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('nova matrícula avisa os admins e devolve a matrícula', async () => {
    const created = subscription('Mensal');

    await expect(notifier.subscribed(created)).resolves.toBe(created);
    expect(notifications.notifyAdmins).toHaveBeenCalledWith({
      type: NotificationType.SubscriptionCreated,
      title: 'Nova matrícula',
      body: 'Bruno Costa contratou o plano Mensal.',
      link: '/admin/matriculas',
    });
  });

  it('troca pela recepção avisa o aluno; troca pelo aluno avisa os admins', async () => {
    const previous = subscription('Trimestral');
    const next = subscription('Mensal');

    await notifier.planChanged(admin, previous, next);
    expect(notifications.notifyUser).toHaveBeenCalledWith(
      's1',
      expect.objectContaining({
        type: NotificationType.PlanChangedByAdmin,
        body: 'A recepção mudou seu plano de Trimestral para Mensal.',
      }),
    );

    await notifier.planChanged(student, previous, next);
    expect(notifications.notifyAdmins).toHaveBeenCalledWith(
      expect.objectContaining({
        type: NotificationType.PlanChangedByStudent,
        body: 'Bruno Costa trocou do plano Trimestral para o Mensal.',
      }),
    );
  });

  it('suspensão e cancelamento pelo aluno', async () => {
    await notifier.statusChanged(subscription('Mensal', { status: SubscriptionStatus.Suspended }));
    expect(notifications.notifyUser).toHaveBeenCalledWith(
      's1',
      expect.objectContaining({
        title: 'Matrícula suspensa',
        body: 'Sua matrícula no plano Mensal foi suspensa. Fale com a recepção.',
      }),
    );

    await notifier.cancelledByStudent(subscription('Mensal', { accessUntil: '2026-12-23' }));
    expect(notifications.notifyAdmins).toHaveBeenCalledWith(
      expect.objectContaining({
        body: 'Bruno Costa cancelou o plano Mensal; acesso até 23/12/2026.',
      }),
    );
  });

  it('pagamento avisa o dono da matrícula', async () => {
    repository.findById.mockResolvedValue(subscription('Mensal'));
    const invoice = {
      subscriptionId: 'sub1',
      dueDate: '2026-12-05',
      amountCents: 12990,
    } as Invoice;

    await expect(notifier.invoicePaid(invoice)).resolves.toBe(invoice);
    expect(notifications.notifyUser).toHaveBeenCalledWith(
      's1',
      expect.objectContaining({
        body: 'Recebemos o pagamento da mensalidade de 05/12/2026 (R$ 129,90).',
      }),
    );
  });
});
