import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { addDays } from '../../common/dates/add-days.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { Plan } from '../plans/entities/plan.entity.js';
import { PlanStatus } from '../plans/plan-status.js';
import { PlansService } from '../plans/plans.service.js';
import { INACTIVE_UNIT_MESSAGE } from '../units/unit-messages.js';
import { buildPlanChangeEnrollment } from './enrollment.js';
import type { Subscription } from './entities/subscription.entity.js';
import {
  billingAnchor,
  currentCycle,
  hasLateInvoice,
  hasPrepaidInvoice,
  type PlanChangeQuote,
  quotePlanChange,
} from './plan-change-billing.js';
import { CANCELLED_IS_FINAL, SUBSCRIPTION_NOT_FOUND } from './subscription-messages.js';
import { SubscriptionNotifier } from './subscription-notifier.js';
import { SubscriptionStatus } from './subscription-status.js';
import { SubscriptionChangesRepository } from './subscription-changes.repository.js';
import { SubscriptionsRepository } from './subscriptions.repository.js';

const SAME_PLAN = 'A matrícula já está neste plano';
const INACTIVE_PLAN = 'Escolha um plano ativo';
const SUSPENDED_FOR_STUDENT = 'Matrícula suspensa: fale com a recepção para mudar o plano';
// Só o aluno: o admin pode trocar mesmo assim, porque é quem negocia o atraso com ele.
const LATE_FOR_STUDENT =
  'Há mensalidade em atraso: regularize o pagamento ou fale com a recepção para mudar o plano';
// Trocar ou cancelar cancelaria a mensalidade já paga: o acerto fica com a recepção.
const PREPAID = 'Há mensalidade paga adiantada: fale com a recepção para mudar ou cancelar o plano';

export type PlanChangePreview = {
  current: Subscription;
  plan: Plan;
  quote: PlanChangeQuote;
};

/**
 * Troca e cancelamento do plano. O admin troca qualquer matrícula aberta; o aluno, só a própria
 * e ativa (a dos outros responde 404, como em `GET /subscriptions/:id`).
 */
@Injectable()
export class SubscriptionChangesService {
  constructor(
    private readonly subscriptionsRepository: SubscriptionsRepository,
    private readonly changesRepository: SubscriptionChangesRepository,
    private readonly plansService: PlansService,
    private readonly clock: Clock,
    private readonly notifier: SubscriptionNotifier,
  ) {}

  /** O que a troca cobraria hoje, sem gravar nada (diálogo de confirmação). */
  async previewPlanChange(user: AuthUser, id: string, planId: string): Promise<PlanChangePreview> {
    const current = await this.getChangeable(user, id);
    const plan = await this.getTargetPlan(user, current, planId);
    const quote = quotePlanChange(current, this.clock.today(), plan.monthlyPriceCents);
    return { current, plan, quote };
  }

  /**
   * O plano novo vale hoje: a matrícula atual é encerrada (o mês corrente continua cobrado pelo
   * preço atual) e uma nova começa na mesma unidade e situação, com o mesmo dia de vencimento.
   * A primeira mensalidade dela leva a diferença proporcional dos dias que faltam.
   */
  async changePlan(user: AuthUser, id: string, planId: string): Promise<Subscription> {
    const { current, plan, quote } = await this.previewPlanChange(user, id, planId);
    const today = this.clock.today();
    const { data, invoices } = buildPlanChangeEnrollment(
      today,
      { studentId: current.studentId, plan, unitId: current.unitId, status: current.status },
      quote,
    );
    const result = await this.changesRepository.replacePlan(
      { id, changedAt: this.clock.now(), today },
      data,
      invoices,
    );
    if (result.outcome === 'inactive-unit') {
      throw new BadRequestException(INACTIVE_UNIT_MESSAGE);
    }
    if (result.outcome === 'already-cancelled') {
      // Foi cancelada por outra requisição entre a leitura e a transação.
      throw new ConflictException(CANCELLED_IS_FINAL);
    }
    return this.notifier.planChanged(user, current, await this.getById(result.id));
  }

  /**
   * Cancelamento pelo aluno: as mensalidades que vencem depois de hoje são canceladas e o acesso
   * continua até a véspera do próximo vencimento (o mês corrente já foi cobrado).
   */
  async cancelAtPeriodEnd(student: AuthUser, id: string): Promise<Subscription> {
    const current = await this.getChangeable(student, id);
    const today = this.clock.today();
    const { nextDueDate } = currentCycle(billingAnchor(current.invoices, today), today);
    const cancelled = await this.changesRepository.cancelAtPeriodEnd({
      id,
      changedAt: this.clock.now(),
      today,
      accessUntil: addDays(nextDueDate, -1),
    });
    if (!cancelled) {
      // Mudou de situação entre a leitura e o UPDATE.
      throw new ConflictException(CANCELLED_IS_FINAL);
    }
    return this.notifier.cancelledByStudent(await this.getById(id));
  }

  private async getChangeable(user: AuthUser, id: string): Promise<Subscription> {
    const current = await this.getById(id);
    const isAdmin = user.role === UserRole.Admin;
    if (!isAdmin && current.studentId !== user.id) {
      throw new NotFoundException(SUBSCRIPTION_NOT_FOUND);
    }
    if (current.status === SubscriptionStatus.Cancelled) {
      throw new ConflictException(CANCELLED_IS_FINAL);
    }
    if (!isAdmin && current.status === SubscriptionStatus.Suspended) {
      throw new ConflictException(SUSPENDED_FOR_STUDENT);
    }
    const today = this.clock.today();
    if (!isAdmin && hasLateInvoice(current.invoices, today)) {
      throw new ConflictException(LATE_FOR_STUDENT);
    }
    if (hasPrepaidInvoice(current.invoices, today)) {
      throw new ConflictException(PREPAID);
    }
    return current;
  }

  private async getTargetPlan(
    user: AuthUser,
    current: Subscription,
    planId: string,
  ): Promise<Plan> {
    if (current.planId === planId) {
      throw new ConflictException(SAME_PLAN);
    }
    const plan = await this.plansService.findOne(user, planId);
    if (plan.status !== PlanStatus.Active) {
      throw new BadRequestException(INACTIVE_PLAN);
    }
    return plan;
  }

  private async getById(id: string): Promise<Subscription> {
    const subscription = await this.subscriptionsRepository.findById(id);
    if (subscription === null) {
      throw new NotFoundException(SUBSCRIPTION_NOT_FOUND);
    }
    return subscription;
  }
}
