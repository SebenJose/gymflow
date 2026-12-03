import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import {
  bodyOf,
  createE2eApp,
  createStaffUser,
  login,
  registerStudent,
} from './support/e2e-app.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';
const INSTRUCTOR = { name: 'Iara', email: 'iara@gymflow.dev', password: 'senha-forte-123' };
const PASSWORD = 'senha-forte-123';

describe('Sessão de treino (e2e)', () => {
  let app: INestApplication<App>;
  let instructorToken: string;
  let heloToken: string;
  let igorToken: string;
  let heloId: string;
  let workoutId: string;
  let sessionId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (token: string): [string, string] => ['Authorization', `Bearer ${token}`];

  function stringField(value: unknown, name: string): string {
    if (typeof value !== 'string') {
      throw new Error(`resposta sem ${name}`);
    }
    return value;
  }

  beforeAll(async () => {
    app = await createE2eApp();
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    heloToken = await registerStudent(app, {
      name: 'Helo',
      email: 'helo@gymflow.dev',
      password: PASSWORD,
    });
    igorToken = await registerStudent(app, {
      name: 'Igor',
      email: 'igor@gymflow.dev',
      password: PASSWORD,
    });
    const me = await http()
      .get('/users/me')
      .set(...auth(heloToken));
    heloId = stringField(bodyOf(me).data.id, 'id do aluno');
    const workout = await http()
      .post('/workouts')
      .set(...auth(instructorToken))
      .send({
        studentId: heloId,
        name: 'Treino A',
        exercises: [{ name: 'Supino', sets: 3, reps: 10 }],
      })
      .expect(201);
    workoutId = stringField(bodyOf(workout).data.id, 'id da ficha');
  });

  afterAll(async () => {
    await app.close();
  });

  it('200 com data null quando o aluno não tem treino em aberto', async () => {
    const response = await http()
      .get('/sessions/me/open')
      .set(...auth(heloToken))
      .expect(200);

    expect(bodyOf(response).data).toBeNull();
  });

  it('201 aluno começa o treino da própria ficha', async () => {
    const response = await http()
      .post(`/workouts/${workoutId}/sessions`)
      .set(...auth(heloToken))
      .expect(201);

    expect(bodyOf(response).data).toMatchObject({
      workoutId,
      workoutName: 'Treino A',
      status: 'active',
      pausedSeconds: 0,
      finishedAt: null,
      durationSeconds: null,
    });
    sessionId = stringField(bodyOf(response).data.id, 'id da sessão');
  });

  it('409 ao começar outro treino com um em aberto', async () => {
    await http()
      .post(`/workouts/${workoutId}/sessions`)
      .set(...auth(heloToken))
      .expect(409);
  });

  it('404 ao começar o treino da ficha de outro aluno', async () => {
    await http()
      .post(`/workouts/${workoutId}/sessions`)
      .set(...auth(igorToken))
      .expect(404);
  });

  it('403 instrutor não começa treino', async () => {
    await http()
      .post(`/workouts/${workoutId}/sessions`)
      .set(...auth(instructorToken))
      .expect(403);
  });

  it('401 sem token', async () => {
    await http().get('/sessions/me/open').expect(401);
  });

  it('pausa, recusa pausar de novo e retoma', async () => {
    const paused = await http()
      .post(`/sessions/${sessionId}/pause`)
      .set(...auth(heloToken))
      .expect(200);
    expect(bodyOf(paused).data).toMatchObject({ status: 'paused' });

    await http()
      .post(`/sessions/${sessionId}/pause`)
      .set(...auth(heloToken))
      .expect(409);

    const resumed = await http()
      .post(`/sessions/${sessionId}/resume`)
      .set(...auth(heloToken))
      .expect(200);
    expect(bodyOf(resumed).data).toMatchObject({ status: 'active', pausedAt: null });
  });

  it('409 ao retomar um treino que não está pausado', async () => {
    await http()
      .post(`/sessions/${sessionId}/resume`)
      .set(...auth(heloToken))
      .expect(409);
  });

  it('404 ao pausar o treino de outro aluno ou um inexistente', async () => {
    await http()
      .post(`/sessions/${sessionId}/pause`)
      .set(...auth(igorToken))
      .expect(404);
    await http()
      .post(`/sessions/${MISSING_ID}/pause`)
      .set(...auth(heloToken))
      .expect(404);
  });

  it('o treino em aberto aparece em sessions/me/open', async () => {
    const response = await http()
      .get('/sessions/me/open')
      .set(...auth(heloToken))
      .expect(200);

    expect(bodyOf(response).data).toMatchObject({ id: sessionId, status: 'active' });
  });

  it('finaliza com a duração e recusa finalizar de novo', async () => {
    const response = await http()
      .post(`/sessions/${sessionId}/finish`)
      .set(...auth(heloToken))
      .expect(200);

    expect(bodyOf(response).data).toMatchObject({ status: 'finished' });
    expect(bodyOf(response).data.durationSeconds).toEqual(expect.any(Number));

    await http()
      .post(`/sessions/${sessionId}/finish`)
      .set(...auth(heloToken))
      .expect(409);
  });

  it('depois de finalizar, o aluno pode começar outro treino', async () => {
    const response = await http()
      .post(`/workouts/${workoutId}/sessions`)
      .set(...auth(heloToken))
      .expect(201);
    await http()
      .post(`/sessions/${stringField(bodyOf(response).data.id, 'id')}/finish`)
      .set(...auth(heloToken))
      .expect(200);
  });

  it('histórico: o aluno vê os próprios treinos e a equipe filtra por aluno', async () => {
    const mine = await http()
      .get('/sessions/me')
      .set(...auth(heloToken))
      .expect(200);
    expect(bodyOf(mine).data).toHaveLength(2);

    const igor = await http()
      .get('/sessions/me')
      .set(...auth(igorToken))
      .expect(200);
    expect(bodyOf(igor).data).toHaveLength(0);

    const staff = await http()
      .get(`/sessions?studentId=${heloId}`)
      .set(...auth(instructorToken))
      .expect(200);
    expect(bodyOf(staff).data).toHaveLength(2);

    await http()
      .get('/sessions')
      .set(...auth(heloToken))
      .expect(403);
  });

  it('400 com período invertido', async () => {
    await http()
      .get('/sessions/me?from=2026-03-10&to=2026-03-01')
      .set(...auth(heloToken))
      .expect(400);
  });
});
