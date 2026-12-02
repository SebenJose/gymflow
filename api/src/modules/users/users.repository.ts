import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { UserRole } from '../../common/types/user-role.js';
import { type NewUser, User, type UserChanges } from './entities/user.entity.js';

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

  /** Única consulta que carrega o hash da senha (coluna com `select: false`). */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.repository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
  }

  create(data: NewUser): Promise<User> {
    return this.repository.save(this.repository.create(data));
  }

  /** Só os campos informados mudam; os ausentes mantêm o valor atual. */
  update(user: User, { role, isActive }: UserChanges): Promise<User> {
    return this.repository.save(
      this.repository.merge(user, {
        ...(role === undefined ? {} : { role }),
        ...(isActive === undefined ? {} : { isActive }),
      }),
    );
  }
}
