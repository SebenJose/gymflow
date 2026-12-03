import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { formatBrl, formatDay } from '../notifications/notification-format.js';
import { NotificationType } from '../notifications/notification-type.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import type { Invoice } from './entities/invoice.entity.js';
import type { Subscription } from './entities/subscription.entity.js';
import { SubscriptionStatus } from './subscription-status.js';
import { SubscriptionsRepository } from './subscriptions.repository.js';

const ADMIN_LINK = '/admin/matriculas';
const STUDENT_LINK = '/planos';

const STATUS_MESSAGE: Record<SubscriptionStatus, { title: string; body: string }> = {
  [SubscriptionStatus.Active]: {
    title: 'Matrícula reativada',
    body: 'Sua matrícula no plano {plan} foi reativada.',
  },
  [SubscriptionStatus.Suspended]: {
    title: 'Matrícula suspensa',
    body: 'Sua matrícula no plano {plan} foi suspensa. Fale com a recepção.',
  },
  [SubscriptionStatus.Cancelled]: {
    title: 'Matrícula cancelada',
    body: 'Sua matrícula no plano {plan} foi cancelada pela recepção.',
  },
};

/**
 * Avisos das ações sobre matrículas: quem agiu não é avisado, a outra parte sim (o admin quando o
 * aluno age; o aluno quando a recepção age). Cada método devolve o que recebeu, para o service
 * terminar com `return this.notifier.x(...)`.
 */
@Injectable()
export class SubscriptionNotifier {
  constructor(
    private readonly notifications: NotificationsService,
    private readonly subscriptionsRepository: SubscriptionsRepository,
  ) {}

  async subscribed(subscription: Subscription): Promise<Subscription> {
    await this.notifications.notifyAdmins({
      type: NotificationType.SubscriptionCreated,
      title: 'Nova matrícula',
      body: `${subscription.student.name} contratou o plano ${subscription.plan.name}.`,
      link: ADMIN_LINK,
    });
    return subscription;
  }

  async statusChanged(subscription: Subscription): Promise<Subscription> {
    const { title, body } = STATUS_MESSAGE[subscription.status];
    await this.notifications.notifyUser(subscription.studentId, {
      type: NotificationType.StatusChanged,
      title,
      body: body.replace('{plan}', subscription.plan.name),
      link: STUDENT_LINK,
    });
    return subscription;
  }

  async invoicePaid(invoice: Invoice): Promise<Invoice> {
    const subscription = await this.subscriptionsRepository.findById(invoice.subscriptionId);
    if (subscription !== null) {
      await this.notifications.notifyUser(subscription.studentId, {
        type: NotificationType.PaymentRegistered,
        title: 'Pagamento registrado',
        body: `Recebemos o pagamento da mensalidade de ${formatDay(invoice.dueDate)} (${formatBrl(invoice.amountCents)}).`,
        link: STUDENT_LINK,
      });
    }
    return invoice;
  }

  async planChanged(
    actor: AuthUser,
    previous: Subscription,
    next: Subscription,
  ): Promise<Subscription> {
    if (actor.role === UserRole.Admin) {
      await this.notifications.notifyUser(next.studentId, {
        type: NotificationType.PlanChangedByAdmin,
        title: 'Plano alterado',
        body: `A recepção mudou seu plano de ${previous.plan.name} para ${next.plan.name}.`,
        link: STUDENT_LINK,
      });
    } else {
      await this.notifications.notifyAdmins({
        type: NotificationType.PlanChangedByStudent,
        title: 'Troca de plano',
        body: `${next.student.name} trocou do plano ${previous.plan.name} para o ${next.plan.name}.`,
        link: ADMIN_LINK,
      });
    }
    return next;
  }

  async cancelledByStudent(subscription: Subscription): Promise<Subscription> {
    const until =
      subscription.accessUntil === null
        ? ''
        : `; acesso até ${formatDay(subscription.accessUntil)}`;
    await this.notifications.notifyAdmins({
      type: NotificationType.PlanCancelledByStudent,
      title: 'Plano cancelado pelo aluno',
      body: `${subscription.student.name} cancelou o plano ${subscription.plan.name}${until}.`,
      link: ADMIN_LINK,
    });
    return subscription;
  }
}
