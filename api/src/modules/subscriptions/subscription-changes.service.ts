import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import type { Plan } from '../plans/entities/plan.entity.js';
import { PlanStatus } from '../plans/plan-status.js';
import { PlansService } from '../plans/plans.service.js';
import { INACTIVE_UNIT_MESSAGE } from '../units/unit-messages.js';
import { buildPlanChangeEnrollment } from './enrollment.js';
import type { Subscription } from './entities/subscription.entity.js';
import { hasPrepaidInvoice, type PlanChangeQuote, quotePlanChange } from './plan-change-billing.js';
import { CANCELLED_IS_FINAL, SUBSCRIPTION_NOT_FOUND } from './subscription-messages.js';
import { SubscriptionStatus } from './subscription-status.js';
import { SubscriptionsRepository } from './subscriptions.repository.js';

const SAME_PLAN = 'A matrícula já está neste plano';
const INACTIVE_PLAN = 'Escolha um plano ativo';
// Trocar ou cancelar cancelaria a mensalidade já paga: o acerto fica com a recepção.
const PREPAID = 'Há mensalidade paga adiantada: fale com a recepção para mudar o plano';

export type PlanChangePreview = {
  current: Subscription;
  plan: Plan;
  quote: PlanChangeQuote;
};

/** Troca de plano: prévia da cobrança e a troca em si, com a mesma conta nas duas. */
@Injectable()
export class SubscriptionChangesService {
  constructor(
    private readonly subscriptionsRepository: SubscriptionsRepository,
    private readonly plansService: PlansService,
    private readonly clock: Clock,
  ) {}

  /** O que a troca cobraria hoje, sem gravar nada (diálogo de confirmação). */
  async previewPlanChange(user: AuthUser, id: string, planId: string): Promise<PlanChangePreview> {
    const current = await this.getChangeable(id);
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
    const result = await this.subscriptionsRepository.replacePlan(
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
    return this.getById(result.id);
  }

  private async getChangeable(id: string): Promise<Subscription> {
    const current = await this.getById(id);
    if (current.status === SubscriptionStatus.Cancelled) {
      throw new ConflictException(CANCELLED_IS_FINAL);
    }
    if (hasPrepaidInvoice(current.invoices, this.clock.today())) {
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
