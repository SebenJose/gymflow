import { Injectable } from '@nestjs/common';
import { BUSINESS_TIME_ZONE, Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { isValidCpf } from '../../common/validation/cpf.js';
import type { GymClass } from '../classes/entities/gym-class.entity.js';
import type { Plan } from '../plans/entities/plan.entity.js';
import { PlanStatus } from '../plans/plan-status.js';
import type { Unit } from '../units/entities/unit.entity.js';
import type { User } from '../users/entities/user.entity.js';
import type { Workout } from '../workouts/entities/workout.entity.js';
import { type SearchResult, SearchResultType } from './search-result.js';
import { type ClassWindow, SearchRepository } from './search.repository.js';

/** Máximo de resultados de cada tipo. */
export const SEARCH_LIMIT_PER_TYPE = 5;
/** Aulas buscadas: de agora até 14 dias à frente. */
export const SEARCH_CLASS_WINDOW_DAYS = 14;
const MILLISECONDS_PER_DAY = 86_400_000;
const CENTS_PER_REAL = 100;

const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.Student]: 'Aluno',
  [UserRole.Instructor]: 'Instrutor',
  [UserRole.Admin]: 'Admin',
};
const PLAN_STATUS_LABELS: Record<PlanStatus, string> = {
  [PlanStatus.Draft]: 'Rascunho',
  [PlanStatus.Active]: 'Ativo',
  [PlanStatus.Inactive]: 'Inativo',
};

// "Sáb, 05/12 · 07:00" no fuso da academia, como nas telas do front.
const CLASS_DAY_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: BUSINESS_TIME_ZONE,
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
});
const CLASS_TIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: BUSINESS_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const PRICE_FORMATTER = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

@Injectable()
export class SearchService {
  constructor(
    private readonly searchRepository: SearchRepository,
    private readonly clock: Clock,
  ) {}

  /** O que cada papel pode encontrar, na ordem em que aparece no front. */
  search(user: AuthUser, term: string): Promise<SearchResult[]> {
    switch (user.role) {
      case UserRole.Student:
        return this.searchAsStudent(user.id, term);
      case UserRole.Instructor:
        return this.searchAsInstructor(term);
      case UserRole.Admin:
        return this.searchAsAdmin(term);
    }
  }

  private async searchAsStudent(studentId: string, term: string): Promise<SearchResult[]> {
    const [workouts, classes, plans] = await Promise.all([
      this.searchRepository.findWorkouts(term, studentId, SEARCH_LIMIT_PER_TYPE),
      this.searchRepository.findClasses(term, this.classWindow(), SEARCH_LIMIT_PER_TYPE),
      this.searchRepository.findPlans(term, true, SEARCH_LIMIT_PER_TYPE),
    ]);
    return [
      ...workouts.map((workout) => workoutResult(workout, workout.focus ?? 'Ficha de treino')),
      ...classes.map(classResult),
      ...plans.map((plan) => planResult(plan, false)),
    ];
  }

  private async searchAsInstructor(term: string): Promise<SearchResult[]> {
    const [students, workouts, classes] = await Promise.all([
      this.searchRepository.findActiveStudents(term, SEARCH_LIMIT_PER_TYPE),
      this.searchRepository.findWorkouts(term, null, SEARCH_LIMIT_PER_TYPE),
      this.searchRepository.findClasses(term, this.classWindow(), SEARCH_LIMIT_PER_TYPE),
    ]);
    return [
      ...students.map(studentResult),
      ...workouts.map((workout) => workoutResult(workout, workout.student.name)),
      ...classes.map(classResult),
    ];
  }

  private async searchAsAdmin(term: string): Promise<SearchResult[]> {
    const [users, plans, classes, units] = await Promise.all([
      this.searchRepository.findUsers(term, cpfOf(term), SEARCH_LIMIT_PER_TYPE),
      this.searchRepository.findPlans(term, false, SEARCH_LIMIT_PER_TYPE),
      this.searchRepository.findClasses(term, this.classWindow(), SEARCH_LIMIT_PER_TYPE),
      this.searchRepository.findUnits(term, SEARCH_LIMIT_PER_TYPE),
    ]);
    return [
      ...users.map(userResult),
      ...plans.map((plan) => planResult(plan, true)),
      ...classes.map(classResult),
      ...units.map(unitResult),
    ];
  }

  private classWindow(): ClassWindow {
    const from = this.clock.now();
    return {
      from,
      to: new Date(from.getTime() + SEARCH_CLASS_WINDOW_DAYS * MILLISECONDS_PER_DAY),
    };
  }
}

/** CPF completo e válido (com ou sem máscara), só com dígitos; senão `null`. */
function cpfOf(term: string): string | null {
  const digits = term.replace(/[.\-\s]/g, '');
  return isValidCpf(digits) ? digits : null;
}

function studentResult(student: User): SearchResult {
  return {
    type: SearchResultType.Student,
    id: student.id,
    title: student.name,
    subtitle: student.email,
  };
}

// O CPF nunca vai na resposta, nem quando foi ele que encontrou o usuário.
function userResult(user: User): SearchResult {
  return {
    type: SearchResultType.User,
    id: user.id,
    title: user.name,
    subtitle: `${ROLE_LABELS[user.role]} · ${user.email}${user.isActive ? '' : ' · Inativo'}`,
  };
}

function workoutResult(workout: Workout, subtitle: string): SearchResult {
  return { type: SearchResultType.Workout, id: workout.id, title: workout.name, subtitle };
}

function classResult(gymClass: GymClass): SearchResult {
  const when = `${formatClassDay(gymClass.startsAt)} · ${CLASS_TIME_FORMATTER.format(gymClass.startsAt)}`;
  return {
    type: SearchResultType.Class,
    id: gymClass.id,
    title: gymClass.name,
    subtitle: gymClass.instructor === null ? when : `${when} · ${gymClass.instructor.name}`,
  };
}

// "sáb., 05/12" vira "Sáb, 05/12".
function formatClassDay(startsAt: Date): string {
  const label = CLASS_DAY_FORMATTER.format(startsAt).replace('.', '');
  return `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
}

function planResult(plan: Plan, showStatus: boolean): SearchResult {
  const price = `${PRICE_FORMATTER.format(plan.monthlyPriceCents / CENTS_PER_REAL)}/mês`;
  return {
    type: SearchResultType.Plan,
    id: plan.id,
    title: plan.name,
    subtitle: showStatus ? `${price} · ${PLAN_STATUS_LABELS[plan.status]}` : price,
  };
}

function unitResult(unit: Unit): SearchResult {
  const status = unit.isActive ? null : 'Inativa';
  return {
    type: SearchResultType.Unit,
    id: unit.id,
    title: unit.name,
    subtitle: [unit.address ?? 'Sem endereço', status].filter((part) => part !== null).join(' · '),
  };
}
