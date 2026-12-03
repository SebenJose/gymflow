import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { PasswordHasher } from '../auth/password-hasher.js';
import { isPlausibleBirthDate } from './birth-date.js';
import { BIRTH_DATE_MESSAGE } from './dto/personal-data-fields.js';
import {
  type PersonalDataChanges,
  type User,
  USER_CPF_UNIQUE_INDEX,
  type UserChanges,
} from './entities/user.entity.js';
import { normalizeEmail } from './normalize-email.js';
import { type UserFilter, UsersRepository } from './users.repository.js';

/** Dados de uma conta nova, com a senha ainda em texto puro e os dados pessoais opcionais. */
export type NewAccount = Pick<User, 'name' | 'email' | 'role'> & {
  password: string;
} & PersonalDataChanges;

/** Edição do próprio perfil; a troca de senha exige a senha atual. */
export type ProfileUpdate = PersonalDataChanges & {
  name?: string;
  currentPassword?: string;
  newPassword?: string;
};

const NOT_A_STUDENT_GOAL_MESSAGE = 'A meta só pode ser definida para alunos';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly clock: Clock,
  ) {}

  /**
   * Cria a conta com nome aparado, e-mail normalizado e senha em hash. A unicidade do e-mail é
   * garantida pela constraint do banco, sem corrida entre consulta e inserção.
   */
  async create(account: NewAccount): Promise<User> {
    const { name, email, password, role, phone, birthDate, cpf } = account;
    this.assertPlausibleBirthDate(birthDate);
    const passwordHash = await this.passwordHasher.hash(password);
    return withUniqueConflicts(() =>
      this.usersRepository.create({
        name: name.trim(),
        email: normalizeEmail(email),
        passwordHash,
        role,
        phone,
        birthDate,
        cpf,
      }),
    );
  }

  /** Admin lista qualquer papel; instrutor só lista alunos (para montar as fichas). */
  findAll(requester: AuthUser, filter: UserFilter = {}): Promise<User[]> {
    if (requester.role === UserRole.Admin) {
      return this.usersRepository.findAll(filter);
    }
    if (filter.role !== undefined && filter.role !== UserRole.Student) {
      throw new ForbiddenException('Instrutores só podem listar alunos');
    }
    return this.usersRepository.findAll({ ...filter, role: UserRole.Student });
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (user === null) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return user;
  }

  /** Usuário ativo com esse id, ou `null` se ele não existe ou foi desativado. */
  async findActiveById(id: string): Promise<User | null> {
    const user = await this.usersRepository.findById(id);
    return user?.isActive === true ? user : null;
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository.findByEmailWithPassword(email);
  }

  /**
   * Altera papel e/ou situação (só admin chega aqui). O admin não pode se desativar nem se
   * rebaixar: perderia o acesso e a academia poderia ficar sem administrador.
   */
  async update(requester: AuthUser, id: string, changes: UserChanges): Promise<User> {
    if (id === requester.id && isSelfLockout(changes)) {
      throw new ForbiddenException('Você não pode desativar nem rebaixar a própria conta');
    }
    this.assertPlausibleBirthDate(changes.birthDate);
    const user = await this.findById(id);
    return withUniqueConflicts(() => this.usersRepository.update(user, changes));
  }

  /** A meta mensal só existe para alunos; `null` a remove. */
  async updateWorkoutGoal(id: string, monthlyWorkoutGoal: number | null): Promise<User> {
    const user = await this.findById(id);
    if (user.role !== UserRole.Student) {
      throw new BadRequestException(NOT_A_STUDENT_GOAL_MESSAGE);
    }
    return this.usersRepository.updateWorkoutGoal(user, monthlyWorkoutGoal);
  }

  /**
   * Atualiza nome, senha e/ou dados pessoais do próprio usuário. Senha atual errada é 400, não 401: o front trata
   * 401 como sessão expirada e deslogaria o usuário. Trocar a senha não invalida o token atual
   * (decisão do plano: a sessão em uso continua válida até expirar).
   */
  async updateProfile(id: string, update: ProfileUpdate): Promise<User> {
    const { name, currentPassword, newPassword, ...personalData } = update;
    if (Object.values(update).every((value) => value === undefined)) {
      throw new BadRequestException('Informe ao menos um campo para atualizar');
    }
    if (newPassword === undefined && currentPassword !== undefined) {
      throw new BadRequestException('Informe a nova senha');
    }
    if (newPassword !== undefined && currentPassword === undefined) {
      throw new BadRequestException('Informe a senha atual para definir uma nova senha');
    }
    this.assertPlausibleBirthDate(personalData.birthDate);
    const user = await this.usersRepository.findByIdWithPassword(id);
    if (user === null) {
      throw new NotFoundException('Usuário não encontrado');
    }
    const passwordHash =
      newPassword === undefined || currentPassword === undefined
        ? undefined
        : await this.replacePassword(user, currentPassword, newPassword);
    return withUniqueConflicts(() =>
      this.usersRepository.updateProfile(user, {
        name: name?.trim(),
        passwordHash,
        ...personalData,
      }),
    );
  }

  /** A faixa de idade depende de "hoje", por isso fica aqui e não no DTO. */
  private assertPlausibleBirthDate(birthDate: string | null | undefined): void {
    if (typeof birthDate === 'string' && !isPlausibleBirthDate(birthDate, this.clock.today())) {
      throw new BadRequestException(BIRTH_DATE_MESSAGE);
    }
  }

  private async replacePassword(user: User, current: string, next: string): Promise<string> {
    if (!(await this.passwordHasher.compare(current, user.passwordHash))) {
      throw new BadRequestException('Senha atual incorreta');
    }
    return this.passwordHasher.hash(next);
  }
}

/**
 * As constraints únicas do banco garantem e-mail e CPF sem corrida entre consulta e gravação; aqui
 * viram 409 com a mensagem certa.
 */
async function withUniqueConflicts(save: () => Promise<User>): Promise<User> {
  try {
    return await save();
  } catch (error) {
    if (isUniqueViolation(error, USER_CPF_UNIQUE_INDEX)) {
      throw new ConflictException('CPF já cadastrado');
    }
    if (isUniqueViolation(error)) {
      throw new ConflictException('E-mail já cadastrado');
    }
    throw error;
  }
}

function isSelfLockout({ role, isActive }: UserChanges): boolean {
  return isActive === false || (role !== undefined && role !== UserRole.Admin);
}
