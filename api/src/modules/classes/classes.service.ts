import {
  BadRequestException,
  ConflictException,
  type HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { isCheckViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { assertValidPeriod } from '../../common/validation/period.js';
import { INACTIVE_UNIT_MESSAGE } from '../units/unit-messages.js';
import { UnitsService } from '../units/units.service.js';
import { UsersService } from '../users/users.service.js';
import {
  type ClassFilter,
  ClassesRepository,
  type ClassWriteFailure,
  type ClassWriteResult,
} from './classes.repository.js';
import type { CreateClassDto } from './dto/create-class.dto.js';
import type { UpdateClassDto } from './dto/update-class.dto.js';
import type { ClassData, GymClass } from './entities/gym-class.entity.js';

const CLASS_NOT_FOUND = 'Aula não encontrada';
const NOT_AN_INSTRUCTOR = 'O responsável pela aula deve ser um instrutor';
const INSTRUCTOR_OUTSIDE_UNIT = 'O instrutor não atua nesta unidade';
const STARTS_IN_THE_PAST = 'A aula deve começar no futuro';
const CAPACITY_BELOW_BOOKINGS = 'O número de vagas não pode ser menor que o de inscritos';

const FAILURE_EXCEPTIONS: Record<ClassWriteFailure, () => HttpException> = {
  'class-not-found': () => new NotFoundException(CLASS_NOT_FOUND),
  // A unidade foi desativada entre a consulta e a gravação.
  'unit-unavailable': () => new BadRequestException(INACTIVE_UNIT_MESSAGE),
  'instructor-outside-unit': () => new BadRequestException(INSTRUCTOR_OUTSIDE_UNIT),
};

@Injectable()
export class ClassesService {
  constructor(
    private readonly classesRepository: ClassesRepository,
    private readonly usersService: UsersService,
    private readonly unitsService: UnitsService,
    private readonly clock: Clock,
  ) {}

  /** Sem data inicial, lista só as aulas a partir de hoje. */
  findAll(filter: ClassFilter): Promise<GymClass[]> {
    assertValidPeriod(filter);
    return this.classesRepository.findAll({ ...filter, from: filter.from ?? this.clock.today() });
  }

  async findOne(id: string): Promise<GymClass> {
    const gymClass = await this.classesRepository.findById(id);
    if (gymClass === null) {
      throw new NotFoundException(CLASS_NOT_FOUND);
    }
    return gymClass;
  }

  /** Sem unidade, a aula vai para a padrão; o instrutor precisa atuar na unidade da aula. */
  async create(author: AuthUser, dto: CreateClassDto): Promise<GymClass> {
    const unit = await this.unitsService.findActiveOrDefault(author, dto.unitId);
    const instructorId =
      dto.instructorId ?? (author.role === UserRole.Instructor ? author.id : undefined);
    const result = await this.classesRepository.create({
      name: dto.name,
      description: dto.description ?? null,
      instructorId: instructorId === undefined ? null : await this.instructorIdOf(instructorId),
      unitId: unit.id,
      room: dto.room ?? null,
      startsAt: this.futureDate(dto.startsAt),
      durationMinutes: dto.durationMinutes,
      capacity: dto.capacity,
    });
    return this.findOne(writtenId(result));
  }

  async update(user: AuthUser, id: string, dto: UpdateClassDto): Promise<GymClass> {
    const { instructorId, unitId, startsAt, ...rest } = dto;
    const data: Partial<ClassData> = {
      ...rest,
      ...(instructorId !== undefined && {
        instructorId: instructorId === null ? null : await this.instructorIdOf(instructorId),
      }),
      ...(unitId !== undefined && { unitId: await this.unitIdFor(user, id, unitId) }),
      ...(startsAt !== undefined && { startsAt: this.futureDate(startsAt) }),
    };

    let result: ClassWriteResult;
    try {
      result = await this.classesRepository.update(id, data);
    } catch (error) {
      throw isCheckViolation(error) ? new ConflictException(CAPACITY_BELOW_BOOKINGS) : error;
    }
    return this.findOne(writtenId(result));
  }

  async remove(id: string): Promise<void> {
    if (!(await this.classesRepository.delete(id))) {
      throw new NotFoundException(CLASS_NOT_FOUND);
    }
  }

  /**
   * Reenviar a unidade atual mantém a aula onde está, mesmo com a unidade desativada (a aula
   * continua editável); só a troca exige unidade ativa, conferida de novo na transação.
   */
  private async unitIdFor(user: AuthUser, classId: string, unitId: string): Promise<string> {
    const current = await this.findOne(classId);
    if (current.unitId === unitId) return unitId;
    return (await this.unitsService.findActiveOrDefault(user, unitId)).id;
  }

  /** Usuário inexistente responde 404; usuário que não é instrutor, 400. */
  private async instructorIdOf(userId: string): Promise<string> {
    const user = await this.usersService.findById(userId);
    if (user.role !== UserRole.Instructor) {
      throw new BadRequestException(NOT_AN_INSTRUCTOR);
    }
    return user.id;
  }

  private futureDate(isoDateTime: string): Date {
    const date = new Date(isoDateTime);
    if (date <= this.clock.now()) {
      throw new BadRequestException(STARTS_IN_THE_PAST);
    }
    return date;
  }
}

function writtenId(result: ClassWriteResult): string {
  if ('failure' in result) {
    throw FAILURE_EXCEPTIONS[result.failure]();
  }
  return result.id;
}
