import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createStaffUser,
  createTestPlan,
  login,
  registerStudent,
  subscribeStudent,
} from './support/e2e-app.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';
const INSTRUCTOR = { name: 'Iara', email: 'iara@gymflow.dev', password: 'senha-forte-123' };
const PASSWORD = 'senha-forte-123';

function stringField(value: unknown, name: string): string {
  if (typeof value !== 'string') {
    throw new Error(`resposta sem ${name}`);
  }
  return value;
}

describe('Resumo de alunos (e2e)', () => {
  let app: INestApplication<App>;
  let instructorToken: string;
  let heloToken: string;
  let heloId: string;
  let igorId: string;
  let instructorId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (token: string): [string, string] => ['Authorization', `Bearer ${token}`];

  async function idOf(token: string): Promise<string> {
    const me = await http()
      .get('/users/me')
      .set(...auth(token));
    return stringField(bodyOf(me).data.id, 'id');
  }

  beforeAll(async () => {
    app = await createE2eApp();
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    const adminToken = await login(app, ADMIN);
    heloToken = await registerStudent(app, {
      name: 'Helo',
      email: 'helo@gymflow.dev',
      password: PASSWORD,
    });
    const igorToken = await registerStudent(app, {
      name: 'Igor',
      email: 'igor@gymflow.dev',
      password: PASSWORD,
    });
    heloId = await idOf(heloToken);
    igorId = await idOf(igorToken);
    instructorId = await idOf(instructorToken);
    await subscribeStudent(app, heloToken, await createTestPlan(app, adminToken));

    const workout = await http()
      .post('/workouts')
      .set(...auth(instructorToken))
      .send({
        studentId: heloId,
        name: 'Treino A',
        exercises: [{ name: 'Supino', sets: 3, reps: 10 }],
      })
      .expect(201);
    const workoutId = stringField(bodyOf(workout).data.id, 'id da ficha');
    // O id do exercício vem da resposta da API.
    const exercises = bodyOf(workout).data.exercises as { id: unknown }[];
    const exerciseId = stringField(exercises[0]?.id, 'id do exercício');
    await http()
      .post(`/workouts/${workoutId}/exercises/${exerciseId}/completions`)
      .set(...auth(heloToken))
      .expect(201);
  });

  afterAll(async () => {
    await app.close();
  });

  it('200 lista só os alunos, com plano, fichas e treinos recentes', async () => {
    const response = await http()
      .get('/students')
      .set(...auth(instructorToken))
      .expect(200);

    // A lista vem da resposta da API.
    const list = bodyOf(response).data as unknown as Record<string, unknown>[];
    expect(list.map((student) => student.id)).toEqual([heloId, igorId]);
    expect(list[0]).toMatchObject({
      name: 'Helo',
      isActive: true,
      subscriptionStatus: 'active',
      workoutCount: 1,
      recentTrainingDays: 1,
    });
    expect(typeof list[0]?.planName).toBe('string');
    expect(typeof list[0]?.lastTrainedAt).toBe('string');
    expect(list[1]).toMatchObject({
      planName: null,
      subscriptionStatus: null,
      workoutCount: 0,
      workoutsUpdatedAt: null,
      lastTrainedAt: null,
      recentTrainingDays: 0,
    });
  });

  it('200 devolve o resumo de um aluno', async () => {
    const response = await http()
      .get(`/students/${heloId}`)
      .set(...auth(instructorToken))
      .expect(200);

    expect(bodyOf(response).data).toMatchObject({
      id: heloId,
      workoutCount: 1,
      birthDate: null,
      monthlyWorkoutGoal: null,
    });
  });

  it('200 traz a meta mensal e a data de nascimento para a equipe', async () => {
    await http()
      .patch('/users/me')
      .set(...auth(heloToken))
      .send({ birthDate: '1997-03-14' })
      .expect(200);
    await http()
      .patch(`/users/${heloId}/workout-goal`)
      .set(...auth(instructorToken))
      .send({ monthlyWorkoutGoal: 12 })
      .expect(200);

    const response = await http()
      .get(`/students/${heloId}`)
      .set(...auth(instructorToken))
      .expect(200);

    expect(bodyOf(response).data).toMatchObject({
      birthDate: '1997-03-14',
      monthlyWorkoutGoal: 12,
    });
  });

  it('404 para id que não é de aluno', async () => {
    await http()
      .get(`/students/${MISSING_ID}`)
      .set(...auth(instructorToken))
      .expect(404);
    await http()
      .get(`/students/${instructorId}`)
      .set(...auth(instructorToken))
      .expect(404);
  });

  it('400 para id mal formado', async () => {
    await http()
      .get('/students/abc')
      .set(...auth(instructorToken))
      .expect(400);
  });

  it('403 para aluno e 401 sem token', async () => {
    await http()
      .get('/students')
      .set(...auth(heloToken))
      .expect(403);
    await http().get('/students').expect(401);
  });
});
