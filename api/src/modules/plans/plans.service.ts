import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  isForeignKeyViolation,
  isUniqueViolation,
  violatedConstraint,
} from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { CreatePlanDto } from './dto/create-plan.dto.js';
import type { UpdatePlanDto } from './dto/update-plan.dto.js';
import type { Plan } from './entities/plan.entity.js';
import { PlanStatus } from './plan-status.js';
import { type PlanSubscribers, PlansRepository } from './plans.repository.js';

const PLAN_NOT_FOUND_MESSAGE = 'Plano não encontrado';
const DUPLICATE_NAME_MESSAGE = 'Já existe um plano com esse nome';
// Nome do índice em entities/plan.entity.ts.
const FEATURED_INDEX = 'uq_plans_featured';
const FEATURED_CONFLICT_MESSAGE = 'Outro plano acabou de ser destacado. Tente novamente';
const PLAN_IN_USE_MESSAGE = 'O plano possui matrículas e não pode ser removido; desative-o';

@Injectable()
export class PlansService {
  constructor(private readonly plansRepository: PlansRepository) {}

  /** Quem não é admin (inclusive o visitante anônimo) só vê os planos ativos. */
  findAll(user: AuthUser | undefined, includeUnavailable: boolean): Promise<Plan[]> {
    if (includeUnavailable && !isAdmin(user)) {
      throw new ForbiddenException('Apenas administradores veem planos em rascunho ou inativos');
    }
    return this.plansRepository.findAll(!includeUnavailable);
  }

  /** Para a gestão de planos do admin (coluna "Assinantes"). */
  countActiveSubscribers(): Promise<PlanSubscribers[]> {
    return this.plansRepository.countActiveSubscribers();
  }

  /** Plano em rascunho ou inativo é tratado como inexistente para quem não é admin. */
  async findOne(user: AuthUser | undefined, id: string): Promise<Plan> {
    const plan = await this.plansRepository.findById(id);
    if (plan === null || (plan.status !== PlanStatus.Active && !isAdmin(user))) {
      throw new NotFoundException(PLAN_NOT_FOUND_MESSAGE);
    }
    return plan;
  }

  create(dto: CreatePlanDto): Promise<Plan> {
    return this.withUniqueName(() => this.plansRepository.create(dto));
  }

  async update(id: string, dto: UpdatePlanDto): Promise<Plan> {
    const plan = await this.withUniqueName(() => this.plansRepository.update(id, dto));
    if (plan === null) {
      throw new NotFoundException(PLAN_NOT_FOUND_MESSAGE);
    }
    return plan;
  }

  /** A FK com RESTRICT impede, no banco, apagar plano que tenha matrículas. */
  async remove(id: string): Promise<void> {
    let removed: boolean;
    try {
      removed = await this.plansRepository.delete(id);
    } catch (error) {
      throw isForeignKeyViolation(error) ? new ConflictException(PLAN_IN_USE_MESSAGE) : error;
    }
    if (!removed) {
      throw new NotFoundException(PLAN_NOT_FOUND_MESSAGE);
    }
  }

  /**
   * Nome único e um só plano em destaque são garantidos por índices do banco; a violação vira 409.
   * A do destaque só acontece quando dois admins destacam planos ao mesmo tempo.
   */
  private async withUniqueName<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          violatedConstraint(error) === FEATURED_INDEX
            ? FEATURED_CONFLICT_MESSAGE
            : DUPLICATE_NAME_MESSAGE,
        );
      }
      throw error;
    }
  }
}

function isAdmin(user: AuthUser | undefined): boolean {
  return user?.role === UserRole.Admin;
}
