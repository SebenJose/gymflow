import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type EntityManager, type Repository } from 'typeorm';
import type { DatePeriod } from '../../common/validation/period.js';
import { InstructorUnit } from '../units/entities/instructor-unit.entity.js';
import { Unit } from '../units/entities/unit.entity.js';
import { type ClassData, GymClass } from './entities/gym-class.entity.js';
import { whereStartsWithin } from './starts-within.js';

export type ClassFilter = DatePeriod & { unitId?: string };

/** Por que a gravação foi recusada dentro da transação. */
export type ClassWriteFailure = 'class-not-found' | 'unit-unavailable' | 'instructor-outside-unit';
export type ClassWriteResult = { id: string } | { failure: ClassWriteFailure };

type Assignment = Pick<ClassData, 'unitId' | 'instructorId'>;

@Injectable()
export class ClassesRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  findById(id: string): Promise<GymClass | null> {
    return this.classes().findOne({ where: { id }, relations: { instructor: true, unit: true } });
  }

  findAll({ unitId, ...period }: ClassFilter): Promise<GymClass[]> {
    const query = this.classes()
      .createQueryBuilder('gymClass')
      .leftJoinAndSelect('gymClass.instructor', 'instructor')
      .innerJoinAndSelect('gymClass.unit', 'unit')
      .orderBy('gymClass.startsAt', 'ASC');
    if (unitId !== undefined) {
      query.andWhere('gymClass.unitId = :unitId', { unitId });
    }
    return whereStartsWithin(query, 'gymClass', period).getMany();
  }

  /**
   * Cria a aula se a unidade estiver ativa e o instrutor atuar nela. A unidade e o vínculo ficam
   * travados para leitura até o fim da transação, então não mudam entre a conferência e a gravação.
   */
  create(data: ClassData): Promise<ClassWriteResult> {
    return this.dataSource.transaction(async (manager) => {
      const failure = await assignmentFailure(manager, data, true);
      if (failure !== null) {
        return { failure };
      }
      const gymClass = await manager.save(manager.create(GymClass, data));
      return { id: gymClass.id };
    });
  }

  /**
   * Aplica as mudanças com as mesmas conferências do cadastro quando a unidade ou o instrutor
   * mudam. Reduzir as vagas abaixo do número de inscritos viola o CHECK da tabela.
   */
  update(id: string, changes: Partial<ClassData>): Promise<ClassWriteResult> {
    return this.dataSource.transaction(async (manager) => {
      const classes = manager.getRepository(GymClass);
      const current = await classes.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
      if (current === null) {
        return { failure: 'class-not-found' };
      }
      // Aula que já está numa unidade desativada continua editável; só não entra aula nova nela.
      const movesUnit = changes.unitId !== undefined && changes.unitId !== current.unitId;
      const reassigns = changes.unitId !== undefined || changes.instructorId !== undefined;
      const updated = classes.merge(current, changes);
      if (reassigns) {
        const failure = await assignmentFailure(manager, updated, movesUnit);
        if (failure !== null) {
          return { failure };
        }
      }
      await classes.save(updated);
      return { id };
    });
  }

  /** As inscrições são removidas em cascata. Retorna se a aula existia. */
  async delete(id: string): Promise<boolean> {
    const result = await this.classes().delete({ id });
    return (result.affected ?? 0) > 0;
  }

  private classes(): Repository<GymClass> {
    return this.dataSource.getRepository(GymClass);
  }
}

/** Confere, com `FOR SHARE`, a unidade ativa (quando pedido) e o vínculo instrutor ↔ unidade. */
async function assignmentFailure(
  manager: EntityManager,
  { unitId, instructorId }: Assignment,
  requireActiveUnit: boolean,
): Promise<ClassWriteFailure | null> {
  if (requireActiveUnit) {
    const unit = await manager.findOne(Unit, {
      where: { id: unitId, isActive: true },
      lock: { mode: 'pessimistic_read' },
    });
    if (unit === null) {
      return 'unit-unavailable';
    }
  }
  if (instructorId !== null) {
    const link = await manager.findOne(InstructorUnit, {
      where: { instructorId, unitId },
      lock: { mode: 'pessimistic_read' },
    });
    if (link === null) {
      return 'instructor-outside-unit';
    }
  }
  return null;
}
