import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import type { DataSource } from 'typeorm';
import { containsPattern } from '../../common/database/escape-like.js';
import { UserRole } from '../../common/types/user-role.js';
import { GymClass } from '../classes/entities/gym-class.entity.js';
import { Plan } from '../plans/entities/plan.entity.js';
import { PlanStatus } from '../plans/plan-status.js';
import { Unit } from '../units/entities/unit.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Workout } from '../workouts/entities/workout.entity.js';

/** Janela de tempo das aulas buscadas: `[from, to)`. */
export type ClassWindow = { from: Date; to: Date };

/**
 * Só leitura, nas tabelas dos outros módulos: a busca não muda nenhum deles. `term` é o texto
 * digitado (procurado com `ILIKE`, sem curingas do usuário); `limit` é o máximo por tipo.
 */
@Injectable()
export class SearchRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** Alunos com conta ativa, por nome ou e-mail. */
  findActiveStudents(term: string, limit: number): Promise<User[]> {
    return this.dataSource
      .getRepository(User)
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.Student })
      .andWhere('user.isActive = true')
      .andWhere('(user.name ILIKE :contains OR user.email ILIKE :contains)', {
        contains: containsPattern(term),
      })
      .orderBy('user.name', 'ASC')
      .addOrderBy('user.id', 'ASC')
      .limit(limit)
      .getMany();
  }

  /** Usuários de qualquer papel por nome ou e-mail; com `cpf`, também o CPF exato. */
  findUsers(term: string, cpf: string | null, limit: number): Promise<User[]> {
    const byText = '(user.name ILIKE :contains OR user.email ILIKE :contains)';
    return this.dataSource
      .getRepository(User)
      .createQueryBuilder('user')
      .where(cpf === null ? byText : `(${byText} OR user.cpf = :cpf)`, {
        contains: containsPattern(term),
        cpf,
      })
      .orderBy('user.name', 'ASC')
      .addOrderBy('user.id', 'ASC')
      .limit(limit)
      .getMany();
  }

  /** Fichas pelo nome ou foco, com o aluno; com `studentId`, só as dele. */
  findWorkouts(term: string, studentId: string | null, limit: number): Promise<Workout[]> {
    const query = this.dataSource
      .getRepository(Workout)
      .createQueryBuilder('workout')
      .innerJoinAndSelect('workout.student', 'student')
      .where('(workout.name ILIKE :contains OR workout.focus ILIKE :contains)', {
        contains: containsPattern(term),
      });
    if (studentId !== null) query.andWhere('workout.studentId = :studentId', { studentId });
    return query
      .orderBy('workout.name', 'ASC')
      .addOrderBy('workout.id', 'ASC')
      .take(limit)
      .getMany();
  }

  /** Aulas da janela pelo nome, as mais próximas primeiro, com o instrutor. */
  findClasses(term: string, window: ClassWindow, limit: number): Promise<GymClass[]> {
    return this.dataSource
      .getRepository(GymClass)
      .createQueryBuilder('gymClass')
      .leftJoinAndSelect('gymClass.instructor', 'instructor')
      .where('gymClass.name ILIKE :contains', { contains: containsPattern(term) })
      .andWhere('gymClass.startsAt >= :from AND gymClass.startsAt < :to', window)
      .orderBy('gymClass.startsAt', 'ASC')
      .addOrderBy('gymClass.id', 'ASC')
      .take(limit)
      .getMany();
  }

  /** Planos pelo nome; com `onlyActive`, só os que estão à venda. */
  findPlans(term: string, onlyActive: boolean, limit: number): Promise<Plan[]> {
    const query = this.dataSource
      .getRepository(Plan)
      .createQueryBuilder('plan')
      .where('plan.name ILIKE :contains', { contains: containsPattern(term) });
    if (onlyActive) query.andWhere('plan.status = :status', { status: PlanStatus.Active });
    return query.orderBy('plan.name', 'ASC').addOrderBy('plan.id', 'ASC').limit(limit).getMany();
  }

  /** Unidades pelo nome ou endereço. */
  findUnits(term: string, limit: number): Promise<Unit[]> {
    return this.dataSource
      .getRepository(Unit)
      .createQueryBuilder('unit')
      .where('(unit.name ILIKE :contains OR unit.address ILIKE :contains)', {
        contains: containsPattern(term),
      })
      .orderBy('unit.name', 'ASC')
      .addOrderBy('unit.id', 'ASC')
      .limit(limit)
      .getMany();
  }
}
