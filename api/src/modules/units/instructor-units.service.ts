import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { isForeignKeyViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';
import type { Unit } from './entities/unit.entity.js';
import { InstructorUnitsRepository } from './instructor-units.repository.js';
import { INACTIVE_UNIT_MESSAGE, UNIT_NOT_FOUND_MESSAGE } from './unit-messages.js';
import { UnitsRepository } from './units.repository.js';
import { UnitsService } from './units.service.js';

const ONLY_INSTRUCTORS_MESSAGE = 'Unidades só podem ser atribuídas a instrutores';

/** Em quais unidades cada instrutor atua. */
@Injectable()
export class InstructorUnitsService {
  constructor(
    private readonly instructorUnitsRepository: InstructorUnitsRepository,
    private readonly unitsRepository: UnitsRepository,
    private readonly usersService: UsersService,
    private readonly unitsService: UnitsService,
  ) {}

  findMine(instructorId: string): Promise<Unit[]> {
    return this.instructorUnitsRepository.findUnitsOf(instructorId);
  }

  /** Lança 404 se o usuário não existir; quem não é instrutor não tem unidades. */
  async findForUser(userId: string): Promise<Unit[]> {
    await this.usersService.findById(userId);
    return this.instructorUnitsRepository.findUnitsOf(userId);
  }

  /**
   * Instrutores ativos da unidade, para escolher quem dá uma aula nela. Lança 404 sem a unidade,
   * e também para quem não é admin quando ela está desativada (a mesma regra de `GET /units/:id`).
   */
  async findInstructors(viewer: AuthUser, unitId: string): Promise<User[]> {
    await this.unitsService.findOne(viewer, unitId);
    return this.instructorUnitsRepository.findInstructorsOf(unitId);
  }

  /**
   * Substitui a lista de unidades do instrutor. Unidade inativa não pode ser acrescentada, mas
   * pode continuar na lista se o instrutor já atuava nela.
   */
  async replace(userId: string, unitIds: readonly string[]): Promise<Unit[]> {
    const user = await this.usersService.findById(userId);
    if (user.role !== UserRole.Instructor) {
      throw new BadRequestException(ONLY_INSTRUCTORS_MESSAGE);
    }
    const units = await this.unitsRepository.findByIds(unitIds);
    if (units.length !== unitIds.length) {
      throw new NotFoundException(UNIT_NOT_FOUND_MESSAGE);
    }
    const currentIds = new Set(
      (await this.instructorUnitsRepository.findUnitsOf(userId)).map(({ id }) => id),
    );
    if (units.some((unit) => !unit.isActive && !currentIds.has(unit.id))) {
      throw new BadRequestException(INACTIVE_UNIT_MESSAGE);
    }
    try {
      await this.instructorUnitsRepository.replace(userId, unitIds);
    } catch (error) {
      // Unidade removida entre a conferência e a gravação.
      throw isForeignKeyViolation(error) ? new NotFoundException(UNIT_NOT_FOUND_MESSAGE) : error;
    }
    return this.instructorUnitsRepository.findUnitsOf(userId);
  }
}
