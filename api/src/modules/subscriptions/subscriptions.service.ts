import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { PlanStatus } from '../plans/plan-status.js';
import { PlansService } from '../plans/plans.service.js';
import { INACTIVE_UNIT_MESSAGE } from '../units/unit-messages.js';
import { UnitsService } from '../units/units.service.js';
import { UsersService } from '../users/users.service.js';
import { buildEnrollment } from './enrollment.js';
import type { Subscription } from './entities/subscription.entity.js';
import type { Invoice } from './entities/invoice.entity.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';
import {
  type BillingCutoffs,
  billingCutoffs,
  recentCancellationCutoff,
  situationOf,
  type SubscriptionSituation,
} from './subscription-situation.js';
import {
  type PageRequest,
  type SubscriptionFilter,
  type SubscriptionSummary,
  SubscriptionsRepository,
} from './subscriptions.repository.js';

const SUBSCRIPTION_NOT_FOUND = 'Matrícula não encontrada';
const INVOICE_NOT_FOUND = 'Mensalidade não encontrada';
const ALREADY_SUBSCRIBED = 'O aluno já possui uma matrícula ativa ou suspensa';
const CANCELLED_IS_FINAL = 'Matrícula cancelada não pode mudar de situação';
const ONLY_PENDING_CAN_BE_PAID = 'Somente mensalidades pendentes podem ser pagas';
const CPF_REQUIRED = 'Cadastre seu CPF antes de contratar um plano';
const SAME_PLAN = 'A matrícula já está neste plano';
const INACTIVE_PLAN = 'Escolha um plano ativo';

/** Janela das "Canceladas" no resumo do admin. */

/** Matrícula com a situação derivada das mensalidades (tela de matrículas do admin). */
export type ClassifiedSubscription = {
  subscription: Subscription;
  situation: SubscriptionSituation;
};

export type SubscriptionPage = { items: ClassifiedSubscription[]; total: number };

export type NewEnrollment = { planId: string; unitId?: string | undefined };

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly subscriptionsRepository: SubscriptionsRepository,
    private readonly plansService: PlansService,
    private readonly unitsService: UnitsService,
    private readonly usersService: UsersService,
    private readonly clock: Clock,
  ) {}

  /**
   * Contrata um plano ativo numa unidade ativa (a padrão, se nenhuma for informada): cria a
   * matrícula e todas as mensalidades da vigência. Exige o CPF no cadastro do aluno.
   */
  async subscribe(student: AuthUser, { planId, unitId }: NewEnrollment): Promise<Subscription> {
    const account = await this.usersService.findById(student.id);
    if (account.cpf === null) {
      throw new BadRequestException(CPF_REQUIRED);
    }
    // Para o aluno, plano e unidade desativados são tratados como inexistentes (404).
    const plan = await this.plansService.findOne(student, planId);
    const unit = await this.unitsService.findActiveOrDefault(student, unitId);
    const { data, invoices } = buildEnrollment(this.clock.today(), {
      studentId: student.id,
      plan,
      unitId: unit.id,
      status: SubscriptionStatus.Active,
    });

    let id: string | null;
    try {
      id = await this.subscriptionsRepository.createWithInvoices(data, invoices);
    } catch (error) {
      throw isUniqueViolation(error) ? new ConflictException(ALREADY_SUBSCRIBED) : error;
    }
    if (id === null) {
      // A unidade foi desativada entre a consulta e a gravação.
      throw new BadRequestException(INACTIVE_UNIT_MESSAGE);
    }
    return this.getById(id);
  }

  findMine(student: AuthUser): Promise<Subscription[]> {
    const cutoffs = billingCutoffs(this.clock.today());
    return this.subscriptionsRepository.findAll({ studentId: student.id }, cutoffs);
  }

  async findAll(filter: SubscriptionFilter): Promise<ClassifiedSubscription[]> {
    const cutoffs = billingCutoffs(this.clock.today());
    const subscriptions = await this.subscriptionsRepository.findAll(filter, cutoffs);
    return subscriptions.map((subscription) => classify(subscription, cutoffs));
  }

  async findPage(filter: SubscriptionFilter, page: PageRequest): Promise<SubscriptionPage> {
    const cutoffs = billingCutoffs(this.clock.today());
    const [subscriptions, total] = await this.subscriptionsRepository.findPage(
      filter,
      cutoffs,
      page,
    );
    return { items: subscriptions.map((subscription) => classify(subscription, cutoffs)), total };
  }

  /** Ativas, pendentes e inadimplentes de hoje, e canceladas nos últimos 30 dias. */
  summarize(filter: Pick<SubscriptionFilter, 'planId' | 'unitId'>): Promise<SubscriptionSummary> {
    return this.subscriptionsRepository.summarize(
      filter,
      billingCutoffs(this.clock.today()),
      recentCancellationCutoff(this.clock.now()),
    );
  }

  /** O aluno só enxerga as próprias matrículas; as dos outros respondem 404. */
  async findOne(user: AuthUser, id: string): Promise<Subscription> {
    const subscription = await this.getById(id);
    if (user.role !== UserRole.Admin && subscription.studentId !== user.id) {
      throw new NotFoundException(SUBSCRIPTION_NOT_FOUND);
    }
    return subscription;
  }

  /** Matrícula ativa e com a data de hoje dentro da vigência (`startDate`..`endDate`). */
  async hasActiveSubscription(studentId: string): Promise<boolean> {
    const today = this.clock.today();
    const subscriptions = await this.subscriptionsRepository.findByStudent(studentId);
    return subscriptions.some(
      ({ status, startDate, endDate }) =>
        status === SubscriptionStatus.Active && startDate <= today && today <= endDate,
    );
  }

  async changeStatus(id: string, status: SubscriptionStatus): Promise<Subscription> {
    const subscription = await this.getById(id);
    if (subscription.status === status) {
      return subscription;
    }
    if (subscription.status === SubscriptionStatus.Cancelled) {
      throw new ConflictException(CANCELLED_IS_FINAL);
    }

    let changed: boolean;
    try {
      changed = await this.subscriptionsRepository.updateStatus(id, status, this.clock.now());
    } catch (error) {
      // Reativar uma suspensa quando o aluno já tem outra matrícula aberta.
      throw isUniqueViolation(error) ? new ConflictException(ALREADY_SUBSCRIBED) : error;
    }
    if (!changed) {
      // Foi cancelada por outra requisição entre a leitura e o UPDATE.
      throw new ConflictException(CANCELLED_IS_FINAL);
    }
    return this.getById(id);
  }

  /**
   * Troca de plano com nova vigência: a matrícula atual é encerrada hoje e uma nova, no plano
   * escolhido, começa hoje na mesma unidade e na mesma situação (ativa ou suspensa). As
   * mensalidades já vencidas continuam cobradas na matrícula antiga.
   */
  async changePlan(admin: AuthUser, id: string, planId: string): Promise<Subscription> {
    const current = await this.getById(id);
    if (current.status === SubscriptionStatus.Cancelled) {
      throw new ConflictException(CANCELLED_IS_FINAL);
    }
    if (current.planId === planId) {
      throw new ConflictException(SAME_PLAN);
    }
    const plan = await this.plansService.findOne(admin, planId);
    if (plan.status !== PlanStatus.Active) {
      throw new BadRequestException(INACTIVE_PLAN);
    }
    const { data, invoices } = buildEnrollment(this.clock.today(), {
      studentId: current.studentId,
      plan,
      unitId: current.unitId,
      status: current.status,
    });
    const result = await this.subscriptionsRepository.replacePlan(
      { id, changedAt: this.clock.now(), today: this.clock.today() },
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

  async payInvoice(id: string): Promise<Invoice> {
    const invoice = await this.getInvoiceById(id);
    if (invoice.status !== InvoiceStatus.Pending) {
      throw new ConflictException(ONLY_PENDING_CAN_BE_PAID);
    }
    const paid = await this.subscriptionsRepository.markInvoicePaid(id, this.clock.now());
    if (!paid) {
      throw new ConflictException(ONLY_PENDING_CAN_BE_PAID);
    }
    return this.getInvoiceById(id);
  }

  private async getById(id: string): Promise<Subscription> {
    const subscription = await this.subscriptionsRepository.findById(id);
    if (subscription === null) {
      throw new NotFoundException(SUBSCRIPTION_NOT_FOUND);
    }
    return subscription;
  }

  private async getInvoiceById(id: string): Promise<Invoice> {
    const invoice = await this.subscriptionsRepository.findInvoiceById(id);
    if (invoice === null) {
      throw new NotFoundException(INVOICE_NOT_FOUND);
    }
    return invoice;
  }
}

function classify(subscription: Subscription, cutoffs: BillingCutoffs): ClassifiedSubscription {
  return { subscription, situation: situationOf(subscription, cutoffs) };
}
