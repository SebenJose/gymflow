import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, Not, Repository } from 'typeorm';
import type { CreatePlanDto } from './dto/create-plan.dto.js';
import type { UpdatePlanDto } from './dto/update-plan.dto.js';
import { Plan } from './entities/plan.entity.js';
import { SubscriptionStatus } from '../subscriptions/subscription-status.js';
import { PlanStatus } from './plan-status.js';

export type PlanSubscribers = { planId: string; activeSubscribers: number };

@Injectable()
export class PlansRepository {
  constructor(@InjectRepository(Plan) private readonly repository: Repository<Plan>) {}

  findAll(onlyActive: boolean): Promise<Plan[]> {
    return this.repository.find({
      where: onlyActive ? { status: PlanStatus.Active } : {},
      order: { monthlyPriceCents: 'ASC', name: 'ASC' },
    });
  }

  /**
   * Matrículas ativas por plano; plano sem nenhuma fica fora da lista. A tabela é lida pelo nome
   * porque a entidade de matrícula depende da de plano (importá-la aqui criaria um ciclo).
   */
  async countActiveSubscribers(): Promise<PlanSubscribers[]> {
    const rows: unknown[] = await this.repository.manager
      .createQueryBuilder()
      .select('subscription.plan_id', 'planId')
      .addSelect('COUNT(*)::int', 'activeSubscribers')
      .from('subscriptions', 'subscription')
      .where('subscription.status = :status', { status: SubscriptionStatus.Active })
      .groupBy('subscription.plan_id')
      .getRawMany();
    return rows.map(toPlanSubscribers);
  }

  findById(id: string): Promise<Plan | null> {
    return this.repository.findOneBy({ id });
  }

  create(data: CreatePlanDto): Promise<Plan> {
    return this.repository.manager.transaction(async (manager) => {
      if (data.isFeatured === true) await this.clearFeatured(manager);
      return manager.save(manager.create(Plan, data));
    });
  }

  /** Retorna `null` se o plano não existir. */
  update(id: string, data: UpdatePlanDto): Promise<Plan | null> {
    return this.repository.manager.transaction(async (manager) => {
      const plan = await manager.findOneBy(Plan, { id });
      if (plan === null) return null;
      if (data.isFeatured === true) await this.clearFeatured(manager, id);
      return manager.save(manager.merge(Plan, plan, data));
    });
  }

  /** Retorna se algum plano foi removido. */
  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  // Tira o destaque do plano atual na mesma transação que marca o novo. Se duas marcações
  // correrem juntas, o índice único parcial deixa só uma passar.
  private async clearFeatured(manager: EntityManager, exceptId?: string): Promise<void> {
    await manager.update(
      Plan,
      exceptId === undefined ? { isFeatured: true } : { isFeatured: true, id: Not(exceptId) },
      { isFeatured: false },
    );
  }
}

function toPlanSubscribers(row: unknown): PlanSubscribers {
  if (typeof row === 'object' && row !== null && 'planId' in row && 'activeSubscribers' in row) {
    const { planId, activeSubscribers } = row;
    if (typeof planId === 'string' && typeof activeSubscribers === 'number') {
      return { planId, activeSubscribers };
    }
  }
  throw new Error('Contagem de assinantes em formato inesperado');
}
