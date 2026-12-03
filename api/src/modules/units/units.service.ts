import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  isCheckViolation,
  isForeignKeyViolation,
  isUniqueViolation,
} from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { CreateUnitDto } from './dto/create-unit.dto.js';
import type { UpdateUnitDto } from './dto/update-unit.dto.js';
import type { Unit } from './entities/unit.entity.js';
import { INACTIVE_UNIT_MESSAGE, UNIT_NOT_FOUND_MESSAGE } from './unit-messages.js';
import { UnitsRepository } from './units.repository.js';

const DUPLICATE_NAME_MESSAGE = 'Já existe uma unidade com esse nome';
const DEFAULT_DEACTIVATION_MESSAGE = 'A unidade padrão não pode ser desativada';
const DEFAULT_REMOVAL_MESSAGE = 'A unidade padrão não pode ser removida';
const UNIT_IN_USE_MESSAGE = 'A unidade possui aulas ou matrículas; desative-a';

@Injectable()
export class UnitsService {
  constructor(private readonly unitsRepository: UnitsRepository) {}

  /** Quem não é admin (inclusive o visitante anônimo) só vê as unidades ativas. */
  findAll(user: AuthUser | undefined, includeInactive: boolean): Promise<Unit[]> {
    if (includeInactive && !isAdmin(user)) {
      throw new ForbiddenException('Apenas administradores veem unidades desativadas');
    }
    return this.unitsRepository.findAll(!includeInactive);
  }

  /** Unidade desativada é tratada como inexistente para quem não é admin. */
  async findOne(user: AuthUser | undefined, id: string): Promise<Unit> {
    const unit = await this.unitsRepository.findById(id);
    if (unit === null || (!unit.isActive && !isAdmin(user))) {
      throw new NotFoundException(UNIT_NOT_FOUND_MESSAGE);
    }
    return unit;
  }

  /**
   * Unidade em que algo novo (matrícula, aula) vai acontecer: a informada, se estiver ativa, ou a
   * padrão quando nenhuma é informada.
   */
  async findActiveOrDefault(user: AuthUser, id: string | undefined): Promise<Unit> {
    const unit =
      id === undefined ? await this.unitsRepository.findDefault() : await this.findOne(user, id);
    if (unit === null) {
      throw new NotFoundException(UNIT_NOT_FOUND_MESSAGE);
    }
    if (!unit.isActive) {
      throw new BadRequestException(INACTIVE_UNIT_MESSAGE);
    }
    return unit;
  }

  create(dto: CreateUnitDto): Promise<Unit> {
    return this.withConstraints(() =>
      this.unitsRepository.create({ name: dto.name, address: dto.address }),
    );
  }

  /** `isDefault: true` torna esta a padrão e desmarca a anterior, numa transação. */
  async update(id: string, dto: UpdateUnitDto): Promise<Unit> {
    const current = await this.findExisting(id);
    const makeDefault = dto.isDefault === true;
    if (dto.isActive === false && (current.isDefault || makeDefault)) {
      throw new ConflictException(DEFAULT_DEACTIVATION_MESSAGE);
    }
    if (makeDefault && !(dto.isActive ?? current.isActive)) {
      throw new BadRequestException(INACTIVE_UNIT_MESSAGE);
    }
    const changes = { name: dto.name, address: dto.address, isActive: dto.isActive };
    const unit = await this.withConstraints(() =>
      this.unitsRepository.update(id, changes, makeDefault),
    );
    if (unit === null) {
      throw new NotFoundException(UNIT_NOT_FOUND_MESSAGE);
    }
    return unit;
  }

  /** As FKs com RESTRICT (aulas e matrículas) impedem, no banco, apagar unidade em uso. */
  async remove(id: string): Promise<void> {
    const current = await this.findExisting(id);
    if (current.isDefault) {
      throw new ConflictException(DEFAULT_REMOVAL_MESSAGE);
    }
    let removed: boolean;
    try {
      removed = await this.unitsRepository.delete(id);
    } catch (error) {
      throw isForeignKeyViolation(error) ? new ConflictException(UNIT_IN_USE_MESSAGE) : error;
    }
    if (!removed) {
      throw new NotFoundException(UNIT_NOT_FOUND_MESSAGE);
    }
  }

  private async findExisting(id: string): Promise<Unit> {
    const unit = await this.unitsRepository.findById(id);
    if (unit === null) {
      throw new NotFoundException(UNIT_NOT_FOUND_MESSAGE);
    }
    return unit;
  }

  /**
   * O nome único e a padrão sempre ativa são garantidos por constraints do banco; as violações
   * (inclusive em alterações simultâneas) viram 409.
   */
  private async withConstraints<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(DUPLICATE_NAME_MESSAGE);
      }
      if (isCheckViolation(error)) {
        throw new ConflictException(DEFAULT_DEACTIVATION_MESSAGE);
      }
      throw error;
    }
  }
}

function isAdmin(user: AuthUser | undefined): boolean {
  return user?.role === UserRole.Admin;
}
