import type { Clock } from '../../common/clock/clock.js';
import { UserRole } from '../../common/types/user-role.js';
import { GymClass } from '../classes/entities/gym-class.entity.js';
import { Plan } from '../plans/entities/plan.entity.js';
import { PlanStatus } from '../plans/plan-status.js';
import { Unit } from '../units/entities/unit.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Workout } from '../workouts/entities/workout.entity.js';
import { SearchResultType } from './search-result.js';
import type { SearchRepository } from './search.repository.js';
import { SEARCH_LIMIT_PER_TYPE, SearchService } from './search.service.js';

const NOW = new Date('2026-12-03T12:00:00Z');
const IN_14_DAYS = new Date('2026-12-17T12:00:00Z');
const VALID_CPF = '52998224725';
// O Intl separa "R$" do valor com um espaço não separável.
const NBSP = '\u00a0';

function user(data: Partial<User>): User {
  return Object.assign(new User(), {
    id: 'u1',
    name: 'Ana Lima',
    email: 'ana@gymflow.dev',
    role: UserRole.Student,
    isActive: true,
    cpf: VALID_CPF,
    ...data,
  });
}

const workout = Object.assign(new Workout(), {
  id: 'w1',
  name: 'Treino A',
  focus: 'Peito e tríceps',
  student: user({}),
});
// 05/12 às 10:00 UTC = 07:00 em São Paulo.
const gymClass = Object.assign(new GymClass(), {
  id: 'c1',
  name: 'Funcional',
  startsAt: new Date('2026-12-05T10:00:00Z'),
  instructor: user({ id: 'i1', name: 'Rafael Souza', role: UserRole.Instructor }),
});
const plan = Object.assign(new Plan(), {
  id: 'p1',
  name: 'Anual',
  monthlyPriceCents: 12990,
  status: PlanStatus.Draft,
});
const unit = Object.assign(new Unit(), {
  id: 'un1',
  name: 'Centro',
  address: null,
  isActive: false,
});

describe('SearchService', () => {
  const repository = {
    findActiveStudents: vi.fn<SearchRepository['findActiveStudents']>(),
    findUsers: vi.fn<SearchRepository['findUsers']>(),
    findWorkouts: vi.fn<SearchRepository['findWorkouts']>(),
    findClasses: vi.fn<SearchRepository['findClasses']>(),
    findPlans: vi.fn<SearchRepository['findPlans']>(),
    findUnits: vi.fn<SearchRepository['findUnits']>(),
  };
  const clock: Clock = { now: () => NOW, today: () => '2026-12-03' };
  // O mock cobre só os métodos que o service chama.
  const service = new SearchService(repository as unknown as SearchRepository, clock);
  const window = { from: NOW, to: IN_14_DAYS };

  beforeEach(() => {
    vi.resetAllMocks();
    repository.findActiveStudents.mockResolvedValue([]);
    repository.findUsers.mockResolvedValue([]);
    repository.findWorkouts.mockResolvedValue([]);
    repository.findClasses.mockResolvedValue([]);
    repository.findPlans.mockResolvedValue([]);
    repository.findUnits.mockResolvedValue([]);
  });

  it('aluno: as próprias fichas, as aulas dos próximos 14 dias e os planos ativos', async () => {
    repository.findWorkouts.mockResolvedValue([workout]);
    repository.findClasses.mockResolvedValue([gymClass]);
    repository.findPlans.mockResolvedValue([plan]);

    const results = await service.search({ id: 's1', role: UserRole.Student }, 'tre');

    expect(repository.findWorkouts).toHaveBeenCalledWith('tre', 's1', SEARCH_LIMIT_PER_TYPE);
    expect(repository.findClasses).toHaveBeenCalledWith('tre', window, SEARCH_LIMIT_PER_TYPE);
    expect(repository.findPlans).toHaveBeenCalledWith('tre', true, SEARCH_LIMIT_PER_TYPE);
    expect(repository.findUsers).not.toHaveBeenCalled();
    expect(repository.findActiveStudents).not.toHaveBeenCalled();
    expect(results).toEqual([
      { type: SearchResultType.Workout, id: 'w1', title: 'Treino A', subtitle: 'Peito e tríceps' },
      {
        type: SearchResultType.Class,
        id: 'c1',
        title: 'Funcional',
        subtitle: 'Sáb, 05/12 · 07:00 · Rafael Souza',
      },
      { type: SearchResultType.Plan, id: 'p1', title: 'Anual', subtitle: `R$${NBSP}129,90/mês` },
    ]);
  });

  it('instrutor: alunos ativos, fichas de qualquer aluno (com o nome dele) e aulas', async () => {
    repository.findActiveStudents.mockResolvedValue([user({})]);
    repository.findWorkouts.mockResolvedValue([
      Object.assign(new Workout(), workout, { focus: null }),
    ]);

    const results = await service.search({ id: 'i1', role: UserRole.Instructor }, 'ana');

    expect(repository.findWorkouts).toHaveBeenCalledWith('ana', null, SEARCH_LIMIT_PER_TYPE);
    expect(repository.findPlans).not.toHaveBeenCalled();
    expect(repository.findUnits).not.toHaveBeenCalled();
    expect(results).toEqual([
      { type: SearchResultType.Student, id: 'u1', title: 'Ana Lima', subtitle: 'ana@gymflow.dev' },
      { type: SearchResultType.Workout, id: 'w1', title: 'Treino A', subtitle: 'Ana Lima' },
    ]);
  });

  it('admin: usuários, planos de qualquer status, aulas e unidades, sem expor o CPF', async () => {
    repository.findUsers.mockResolvedValue([user({ isActive: false })]);
    repository.findPlans.mockResolvedValue([plan]);
    repository.findUnits.mockResolvedValue([unit]);

    const results = await service.search({ id: 'a1', role: UserRole.Admin }, 'an');

    expect(repository.findUsers).toHaveBeenCalledWith('an', null, SEARCH_LIMIT_PER_TYPE);
    expect(repository.findPlans).toHaveBeenCalledWith('an', false, SEARCH_LIMIT_PER_TYPE);
    expect(results).toEqual([
      {
        type: SearchResultType.User,
        id: 'u1',
        title: 'Ana Lima',
        subtitle: 'Aluno · ana@gymflow.dev · Inativo',
      },
      {
        type: SearchResultType.Plan,
        id: 'p1',
        title: 'Anual',
        subtitle: `R$${NBSP}129,90/mês · Rascunho`,
      },
      {
        type: SearchResultType.Unit,
        id: 'un1',
        title: 'Centro',
        subtitle: 'Sem endereço · Inativa',
      },
    ]);
    expect(JSON.stringify(results)).not.toContain(VALID_CPF);
  });

  it('admin: CPF completo e válido, com ou sem máscara, também é procurado', async () => {
    const admin = { id: 'a1', role: UserRole.Admin };

    await service.search(admin, '529.982.247-25');
    await service.search(admin, '52998224726');

    expect(repository.findUsers).toHaveBeenNthCalledWith(
      1,
      '529.982.247-25',
      VALID_CPF,
      SEARCH_LIMIT_PER_TYPE,
    );
    expect(repository.findUsers).toHaveBeenNthCalledWith(
      2,
      '52998224726',
      null,
      SEARCH_LIMIT_PER_TYPE,
    );
  });
});
