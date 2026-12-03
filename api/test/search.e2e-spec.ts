import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import {
  ADMIN,
  assignInstructorUnits,
  bodyOf,
  createE2eApp,
  createStaffUser,
  defaultUnitId,
  giveCpf,
  login,
  registerStudent,
} from './support/e2e-app.js';

const PASSWORD = 'senha-forte-123';
const INSTRUCTOR = { name: 'Iara Força', email: 'iara@gymflow.dev', password: PASSWORD };
const DAY_MS = 86_400_000;
// O termo comum a tudo o que a suíte cria, para cada papel mostrar só o que pode ver.
const TERM = 'força';

type Result = { type: string; id: string; title: string; subtitle: string };

function resultsOf(response: request.Response): Result[] {
  const { results } = bodyOf(response).data;
  if (!Array.isArray(results)) throw new Error('resposta sem results');
  // A forma de cada item é conferida pelas asserções do teste.
  return results as Result[];
}

function idOf(response: request.Response): string {
  const { id } = bodyOf(response).data;
  if (typeof id !== 'string') throw new Error('resposta sem id');
  return id;
}

describe('Busca global (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let instructorToken: string;
  let heloToken: string;
  let heloCpf: string;
  let heloWorkoutId: string;
  let igorWorkoutId: string;
  let nearClassId: string;
  let activePlanId: string;
  let draftPlanId: string;
  let unitId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (token: string): [string, string] => ['Authorization', `Bearer ${token}`];
  const inDays = (days: number): string => new Date(Date.now() + days * DAY_MS).toISOString();
  const search = (token: string, q: string): request.Test =>
    http()
      .get('/search')
      .query({ q })
      .set(...auth(token));

  async function userId(token: string): Promise<string> {
    return idOf(
      await http()
        .get('/users/me')
        .set(...auth(token)),
    );
  }

  async function createWorkout(studentId: string, name: string): Promise<string> {
    const response = await http()
      .post('/workouts')
      .set(...auth(instructorToken))
      .send({ studentId, name, exercises: [{ name: 'Supino', sets: 3, reps: 10 }] })
      .expect(201);
    return idOf(response);
  }

  async function createClass(startsAt: string): Promise<string> {
    const response = await http()
      .post('/classes')
      .set(...auth(instructorToken))
      .send({ name: 'Funcional Força', startsAt, durationMinutes: 45, capacity: 10 })
      .expect(201);
    return idOf(response);
  }

  async function createPlan(name: string, status: 'active' | 'draft'): Promise<string> {
    const response = await http()
      .post('/plans')
      .set(...auth(adminToken))
      .send({ name, monthlyPriceCents: 9990, durationMonths: 3, status })
      .expect(201);
    return idOf(response);
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    // Criar aula exige que a instrutora atue na unidade dela.
    await assignInstructorUnits(app, adminToken, await userId(instructorToken), [
      await defaultUnitId(app),
    ]);
    heloToken = await registerStudent(app, {
      name: 'Helo Força',
      email: 'helo@gymflow.dev',
      password: PASSWORD,
    });
    const igorToken = await registerStudent(app, {
      name: 'Igor',
      email: 'igor@gymflow.dev',
      password: PASSWORD,
    });
    heloCpf = await giveCpf(app, heloToken);
    heloWorkoutId = await createWorkout(await userId(heloToken), 'Treino Força');
    igorWorkoutId = await createWorkout(await userId(igorToken), 'Força do Igor');
    nearClassId = await createClass(inDays(2));
    await createClass(inDays(20));
    activePlanId = await createPlan('Plano Força', 'active');
    draftPlanId = await createPlan('Força Rascunho', 'draft');
    const unit = await http()
      .post('/units')
      .set(...auth(adminToken))
      .send({ name: 'Unidade Força', address: 'Rua das Flores, 10' })
      .expect(201);
    unitId = idOf(unit);
  });

  afterAll(async () => {
    await app.close();
  });

  it('aluno: só as próprias fichas, aulas dos próximos 14 dias e planos ativos', async () => {
    const results = resultsOf(await search(heloToken, TERM).expect(200));

    expect(results.map(({ type, id }) => ({ type, id }))).toEqual([
      { type: 'workout', id: heloWorkoutId },
      { type: 'class', id: nearClassId },
      { type: 'plan', id: activePlanId },
    ]);
    expect(results[1]?.subtitle).toContain('Iara Força');
  });

  it('instrutor: alunos, fichas de qualquer aluno com o nome dele e aulas', async () => {
    const results = resultsOf(await search(instructorToken, TERM).expect(200));

    expect(results.map(({ type }) => type)).toEqual(['student', 'workout', 'workout', 'class']);
    expect(results[0]).toMatchObject({ title: 'Helo Força', subtitle: 'helo@gymflow.dev' });
    expect(results.slice(1, 3).map(({ id, subtitle }) => ({ id, subtitle }))).toEqual([
      { id: igorWorkoutId, subtitle: 'Igor' },
      { id: heloWorkoutId, subtitle: 'Helo Força' },
    ]);
    expect(results[3]?.id).toBe(nearClassId);
  });

  it('admin: usuários, planos de qualquer status, aulas e unidades', async () => {
    const results = resultsOf(await search(adminToken, TERM).expect(200));

    expect(results.map(({ type, title }) => ({ type, title }))).toEqual([
      { type: 'user', title: 'Helo Força' },
      { type: 'user', title: 'Iara Força' },
      { type: 'plan', title: 'Força Rascunho' },
      { type: 'plan', title: 'Plano Força' },
      { type: 'class', title: 'Funcional Força' },
      { type: 'unit', title: 'Unidade Força' },
    ]);
    expect(results.slice(2).map(({ id }) => id)).toEqual([
      draftPlanId,
      activePlanId,
      nearClassId,
      unitId,
    ]);
  });

  it('admin encontra pelo CPF completo, com máscara, sem o CPF na resposta', async () => {
    const masked = heloCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    const response = await search(adminToken, masked).expect(200);

    expect(resultsOf(response)).toEqual([
      expect.objectContaining({ type: 'user', title: 'Helo Força' }),
    ]);
    expect(JSON.stringify(response.body)).not.toContain(heloCpf);
  });

  it('o CPF não encontra nada para quem não é admin', async () => {
    expect(resultsOf(await search(instructorToken, heloCpf).expect(200))).toEqual([]);
  });

  it('% e _ valem como texto, não como curinga', async () => {
    expect(resultsOf(await search(adminToken, '%%').expect(200))).toEqual([]);
  });

  it.each([['a'], ['x'.repeat(81)], ['  ']])('400 para a busca %j', async (q) => {
    const response = await search(heloToken, q).expect(400);
    expect(JSON.stringify(response.body)).toContain('A busca deve ter entre 2 e 80 caracteres');
  });

  it('400 sem o parâmetro q', async () => {
    await http()
      .get('/search')
      .set(...auth(heloToken))
      .expect(400);
  });

  it('401 sem token', async () => {
    await http().get('/search').query({ q: TERM }).expect(401);
  });
});
