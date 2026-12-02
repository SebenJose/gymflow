import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { PasswordHasher } from '../auth/password-hasher.js';
import type { User, UserChanges } from './entities/user.entity.js';
import { normalizeEmail } from './normalize-email.js';
import { type UserFilter, UsersRepository } from './users.repository.js';

/** Dados de uma conta nova, com a senha ainda em texto puro. */
export type NewAccount = Pick<User, 'name' | 'email' | 'role'> & { password: string };

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  /**
   * Cria a conta com nome aparado, e-mail normalizado e senha em hash. A unicidade do e-mail é
   * garantida pela constraint do banco, sem corrida entre consulta e inserção.
   */
  async create(account: NewAccount): Promise<User> {
    const passwordHash = await this.passwordHasher.hash(account.password);
    try {
      return await this.usersRepository.create({
        name: account.name.trim(),
        email: normalizeEmail(account.email),
        passwordHash,
        role: account.role,
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('E-mail já cadastrado');
      }
      throw error;
    }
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
    return this.usersRepository.update(await this.findById(id), changes);
  }
}

function isSelfLockout({ role, isActive }: UserChanges): boolean {
  return isActive === false || (role !== undefined && role !== UserRole.Admin);
}
