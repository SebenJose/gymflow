import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, type SelectQueryBuilder } from 'typeorm';
import type { UserRole } from '../../common/types/user-role.js';
import {
  type NewUser,
  type PersonalDataChanges,
  type ProfileChanges,
  User,
  type UserChanges,
} from './entities/user.entity.js';

export type UserFilter = { role?: UserRole; isActive?: boolean };

@Injectable()
export class UsersRepository {
  constructor(@InjectRepository(User) private readonly repository: Repository<User>) {}

  findAll({ role, isActive }: UserFilter): Promise<User[]> {
    return this.repository.find({
      // Filtro ausente fica fora do `where`, em vez de virar comparação com undefined.
      where: {
        ...(role === undefined ? {} : { role }),
        ...(isActive === undefined ? {} : { isActive }),
      },
      order: { name: 'ASC' },
    });
  }

  findById(id: string): Promise<User | null> {
    return this.repository.findOneBy({ id });
  }

  /** Carrega também o hash da senha (coluna com `select: false`), para o login. */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.withPassword().where('user.email = :email', { email }).getOne();
  }

  /** Carrega também o hash da senha, para conferir a senha atual na troca de senha. */
  findByIdWithPassword(id: string): Promise<User | null> {
    return this.withPassword().where('user.id = :id', { id }).getOne();
  }

  create({ phone, birthDate, cpf, ...account }: NewUser): Promise<User> {
    return this.repository.save(
      this.repository.create({ ...account, ...definedPersonalData({ phone, birthDate, cpf }) }),
    );
  }

  /** Só os campos informados mudam; os ausentes mantêm o valor atual. */
  update(user: User, { role, isActive, ...personalData }: UserChanges): Promise<User> {
    return this.repository.save(
      this.repository.merge(user, {
        ...(role === undefined ? {} : { role }),
        ...(isActive === undefined ? {} : { isActive }),
        ...definedPersonalData(personalData),
      }),
    );
  }

  /** Só os campos informados mudam; os ausentes mantêm o valor atual. */
  updateProfile(
    user: User,
    { name, passwordHash, ...personalData }: ProfileChanges,
  ): Promise<User> {
    return this.repository.save(
      this.repository.merge(user, {
        ...(name === undefined ? {} : { name }),
        ...(passwordHash === undefined ? {} : { passwordHash }),
        ...definedPersonalData(personalData),
      }),
    );
  }

  updateWorkoutGoal(user: User, monthlyWorkoutGoal: number | null): Promise<User> {
    return this.repository.save(this.repository.merge(user, { monthlyWorkoutGoal }));
  }

  private withPassword(): SelectQueryBuilder<User> {
    return this.repository.createQueryBuilder('user').addSelect('user.passwordHash');
  }
}

/** O `merge` do TypeORM copiaria `undefined` por cima do valor atual; só `null` apaga. */
function definedPersonalData({
  phone,
  birthDate,
  cpf,
}: PersonalDataChanges): Partial<Pick<User, 'phone' | 'birthDate'>> & { cpf?: string } {
  return {
    ...(phone === undefined ? {} : { phone }),
    ...(birthDate === undefined ? {} : { birthDate }),
    ...(cpf === undefined ? {} : { cpf }),
  };
}
