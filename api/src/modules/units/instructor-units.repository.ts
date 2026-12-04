import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../common/types/user-role.js';
import { User } from '../users/entities/user.entity.js';
import { InstructorUnit } from './entities/instructor-unit.entity.js';
import { Unit } from './entities/unit.entity.js';

@Injectable()
export class InstructorUnitsRepository {
  constructor(@InjectRepository(Unit) private readonly units: Repository<Unit>) {}

  /** Unidades em que o instrutor atua, em ordem alfabética. */
  findUnitsOf(instructorId: string): Promise<Unit[]> {
    return this.units
      .createQueryBuilder('unit')
      .innerJoin(InstructorUnit, 'link', 'link.unitId = unit.id')
      .where('link.instructorId = :instructorId', { instructorId })
      .orderBy('unit.name', 'ASC')
      .getMany();
  }

  /** Instrutores ativos que atuam na unidade, em ordem alfabética. */
  findInstructorsOf(unitId: string): Promise<User[]> {
    return this.units.manager
      .createQueryBuilder(User, 'user')
      .innerJoin(InstructorUnit, 'link', 'link.instructorId = user.id')
      .where('link.unitId = :unitId', { unitId })
      .andWhere('user.role = :role', { role: UserRole.Instructor })
      .andWhere('user.isActive = true')
      .orderBy('user.name', 'ASC')
      .getMany();
  }

  /** Troca a lista inteira de unidades do instrutor numa transação. */
  async replace(instructorId: string, unitIds: readonly string[]): Promise<void> {
    await this.units.manager.transaction(async (manager) => {
      await manager.delete(InstructorUnit, { instructorId });
      if (unitIds.length > 0) {
        await manager.insert(
          InstructorUnit,
          unitIds.map((unitId) => ({ instructorId, unitId })),
        );
      }
    });
  }
}
