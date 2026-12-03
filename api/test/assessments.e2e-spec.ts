import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { BUSINESS_TIME_ZONE, formatDateInTimeZone } from '../src/common/clock/clock.js';
import { UserRole } from '../src/common/types/user-role.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createStaffUser,
  login,
  registerStudent,
} from './support/e2e-app.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';
const INSTRUCTOR = { name: 'Iara', email: 'iara@gymflow.dev', password: 'senha-forte-123' };
const PASSWORD = 'senha-forte-123';

describe('Avaliações físicas (e2e)', () => {
  let app: INestApplication<App>;
  let instructorToken: string;
  let adminToken: string;
  let heloToken: string;
  let igorToken: string;
  let heloId: string;
  let instructorId: string;
  let assessmentId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (token: string): [string, string] => ['Authorization', `Bearer ${token}`];
  const today = formatDateInTimeZone(new Date(), BUSINESS_TIME_ZONE);

  async function idOf(token: string): Promise<string> {
    const me = await http()
      .get('/users/me')
      .set(...auth(token));
    const id = bodyOf(me).data.id;
    if (typeof id !== 'string') {
      throw new Error('resposta sem id');
    }
    return id;
  }

  beforeAll(async () => {
    app = await createE2eApp();
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    adminToken = await login(app, ADMIN);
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
    heloId = await idOf(heloToken);
    instructorId = await idOf(instructorToken);
  });

  afterAll(async () => {
    await app.close();
  });

  it('201 instrutor registra a avaliação de um aluno', async () => {
    const response = await http()
      .post('/assessments')
      .set(...auth(instructorToken))
      .send({
        studentId: heloId,
        assessedOn: today,
        weightKg: 68.4,
        bodyFatPercent: 22.5,
        notes: 'Boa evolução de força',
        nextAssessmentOn: '2099-01-15',
      })
      .expect(201);

    expect(bodyOf(response).data).toMatchObject({
      studentId: heloId,
      assessor: { id: instructorId, name: 'Iara' },
      assessedOn: today,
      weightKg: 68.4,
      bodyFatPercent: 22.5,
      nextAssessmentOn: '2099-01-15',
    });
    const id = bodyOf(response).data.id;
    if (typeof id !== 'string') {
      throw new Error('avaliação sem id');
    }
    assessmentId = id;
  });

  it('400 com dados inválidos, data futura ou próxima reavaliação antes', async () => {
    for (const body of [
      { studentId: heloId, assessedOn: today, weightKg: 5 },
      { studentId: heloId, assessedOn: '10/03/2026', weightKg: 70 },
      { studentId: heloId, assessedOn: '2099-01-01', weightKg: 70 },
      { studentId: heloId, assessedOn: today, weightKg: 70, nextAssessmentOn: today },
      { studentId: heloId, assessedOn: today, weightKg: 70, bodyFatPercent: 90 },
    ]) {
      await http()
        .post('/assessments')
        .set(...auth(instructorToken))
        .send(body)
        .expect(400);
    }
  });

  it('400 ao avaliar quem não é aluno e 404 aluno inexistente', async () => {
    const body = { assessedOn: today, weightKg: 70 };
    await http()
      .post('/assessments')
      .set(...auth(adminToken))
      .send({ ...body, studentId: instructorId })
      .expect(400);
    await http()
      .post('/assessments')
      .set(...auth(adminToken))
      .send({ ...body, studentId: MISSING_ID })
      .expect(404);
  });

  it('403 aluno não registra avaliação e 401 sem token', async () => {
    await http()
      .post('/assessments')
      .set(...auth(heloToken))
      .send({ studentId: heloId, assessedOn: today, weightKg: 70 })
      .expect(403);
    await http().get('/assessments/me').expect(401);
  });

  it('o aluno vê só as próprias avaliações', async () => {
    const helo = await http()
      .get('/assessments/me')
      .set(...auth(heloToken))
      .expect(200);
    expect(bodyOf(helo).data).toEqual([expect.objectContaining({ id: assessmentId })]);

    const igor = await http()
      .get('/assessments/me')
      .set(...auth(igorToken))
      .expect(200);
    expect(bodyOf(igor).data).toEqual([]);
  });

  it('a equipe lista por aluno; studentId é obrigatório e aluno não usa a rota', async () => {
    const response = await http()
      .get(`/assessments?studentId=${heloId}`)
      .set(...auth(instructorToken))
      .expect(200);
    expect(bodyOf(response).data).toHaveLength(1);

    await http()
      .get('/assessments')
      .set(...auth(instructorToken))
      .expect(400);
    await http()
      .get(`/assessments?studentId=${heloId}`)
      .set(...auth(heloToken))
      .expect(403);
  });

  it('204 remove a avaliação e 404 quando não existe', async () => {
    await http()
      .delete(`/assessments/${assessmentId}`)
      .set(...auth(instructorToken))
      .expect(204);
    await http()
      .delete(`/assessments/${assessmentId}`)
      .set(...auth(instructorToken))
      .expect(404);
  });
});
