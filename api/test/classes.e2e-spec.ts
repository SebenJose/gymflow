import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { UserRole } from '../src/common/types/user-role.js';
import { GymClass } from '../src/modules/classes/entities/gym-class.entity.js';
import {
  ADMIN,
  assignInstructorUnits,
  bodyOf,
  createE2eApp,
  createStaffUser,
  createTestPlan,
  DEFAULT_UNIT_NAME,
  defaultUnitId,
  login,
  registerStudent,
  subscribeStudent,
} from './support/e2e-app.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';
const PASSWORD = 'senha-forte-123';
const INSTRUCTOR = { name: 'Iara', email: 'iara@gymflow.dev', password: PASSWORD };
const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const CONCURRENT_STUDENTS = 6;

type ClassBody = {
  id: string;
  startsAt: string;
  bookedCount: number;
  availableSpots: number;
  cancellableUntil: string;
};

describe('Aulas coletivas (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let instructorToken: string;
  let studentTokens: string[];
  let instructorId: string;
  let mainUnitId: string;
  let planId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (token: string): [string, string] => ['Authorization', `Bearer ${token}`];
  const inDays = (days: number): string => new Date(Date.now() + days * DAY_MS).toISOString();
  const student = (index: number): string => {
    const token = studentTokens[index];
    if (token === undefined) {
      throw new Error(`aluno ${index} não cadastrado`);
    }
    return token;
  };

  async function createClass(capacity: number, startsAt = inDays(1)): Promise<string> {
    const response = await http()
      .post('/classes')
      .set(...auth(instructorToken))
      .send({ name: 'Spinning', startsAt, durationMinutes: 45, capacity })
      .expect(201);
    return String(bodyOf(response).data.id);
  }

  async function classBody(id: string): Promise<ClassBody> {
    const response = await http()
      .get(`/classes/${id}`)
      .set(...auth(student(0)))
      .expect(200);
    // Os dados do teste vêm da resposta da API.
    return bodyOf(response).data as unknown as ClassBody;
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    const me = await http()
      .get('/users/me')
      .set(...auth(instructorToken));
    instructorId = String(bodyOf(me).data.id);
    mainUnitId = await defaultUnitId(app);
    await assignInstructorUnits(app, adminToken, instructorId, [mainUnitId]);
    studentTokens = await Promise.all(
      Array.from({ length: CONCURRENT_STUDENTS }, (_, index) =>
        registerStudent(app, {
          name: `Aluno ${index}`,
          email: `aluno${index}@gymflow.dev`,
          password: PASSWORD,
        }),
      ),
    );
    // Reservar aula exige matrícula ativa.
    planId = await createTestPlan(app, adminToken);
    await Promise.all(studentTokens.map((token) => subscribeStudent(app, token, planId)));
  });

  afterAll(async () => {
    await app.close();
  });

  describe('cadastro de aulas', () => {
    it('201 instrutor cria aula e fica como responsável', async () => {
      const response = await http()
        .post('/classes')
        .set(...auth(instructorToken))
        .send({ name: 'Yoga', startsAt: inDays(2), durationMinutes: 60, capacity: 10 })
        .expect(201);

      expect(bodyOf(response).data).toMatchObject({
        name: 'Yoga',
        instructor: { id: instructorId, name: 'Iara' },
        capacity: 10,
        bookedCount: 0,
        availableSpots: 10,
      });
    });

    it('400 com horário sem fuso, no passado ou responsável que não é instrutor', async () => {
      const base = { name: 'Yoga', durationMinutes: 60, capacity: 10 };
      await http()
        .post('/classes')
        .set(...auth(adminToken))
        .send({ ...base, startsAt: '2030-01-10T18:00:00' })
        .expect(400);
      await http()
        .post('/classes')
        .set(...auth(adminToken))
        .send({ ...base, startsAt: inDays(-1) })
        .expect(400);
      const me = await http()
        .get('/users/me')
        .set(...auth(student(0)));
      await http()
        .post('/classes')
        .set(...auth(adminToken))
        .send({ ...base, startsAt: inDays(1), instructorId: bodyOf(me).data.id })
        .expect(400);
    });

    it('403 para aluno e 401 sem token', async () => {
      const body = { name: 'Yoga', startsAt: inDays(1), durationMinutes: 60, capacity: 10 };
      await http()
        .post('/classes')
        .set(...auth(student(0)))
        .send(body)
        .expect(403);
      await http().post('/classes').send(body).expect(401);
    });

    it('GET /classes 200 lista as aulas do período em ordem de horário', async () => {
      const response = await http()
        .get('/classes')
        .set(...auth(student(0)))
        .expect(200);
      expect(bodyOf(response).data).toEqual([expect.objectContaining({ name: 'Yoga' })]);

      await http()
        .get('/classes?from=2030-01-10&to=2030-01-01')
        .set(...auth(student(0)))
        .expect(400);
    });

    it('PATCH 409 ao reduzir vagas abaixo dos inscritos e 404 para aula inexistente', async () => {
      const id = await createClass(3);
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(0)))
        .expect(201);
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(1)))
        .expect(201);

      await http()
        .patch(`/classes/${id}`)
        .set(...auth(adminToken))
        .send({ capacity: 1 })
        .expect(409);
      await http()
        .patch(`/classes/${MISSING_ID}`)
        .set(...auth(adminToken))
        .send({ capacity: 5 })
        .expect(404);
    });

    it('PATCH 200 remove o responsável com instructorId null; 400 para id inválido', async () => {
      const id = await createClass(5);

      const response = await http()
        .patch(`/classes/${id}`)
        .set(...auth(adminToken))
        .send({ instructorId: null })
        .expect(200);
      expect(bodyOf(response).data).toMatchObject({ id, instructor: null });

      await http()
        .patch(`/classes/${id}`)
        .set(...auth(adminToken))
        .send({ instructorId: 'nao-e-uuid' })
        .expect(400);

      const reassigned = await http()
        .patch(`/classes/${id}`)
        .set(...auth(adminToken))
        .send({ instructorId })
        .expect(200);
      expect(bodyOf(reassigned).data).toMatchObject({ instructor: { id: instructorId } });
    });

    it('DELETE 204 remove a aula com as inscrições', async () => {
      const id = await createClass(3);
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(0)))
        .expect(201);
      await http()
        .delete(`/classes/${id}`)
        .set(...auth(adminToken))
        .expect(204);
      await http()
        .get(`/classes/${id}`)
        .set(...auth(student(0)))
        .expect(404);
    });
  });

  describe('inscrições', () => {
    it('201 inscreve, ocupa a vaga e aparece em /bookings/me e na lista da equipe', async () => {
      const id = await createClass(5);
      const response = await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(2)))
        .expect(201);
      expect(bodyOf(response).data).toMatchObject({
        class: { id, bookedCount: 1, availableSpots: 4 },
      });

      const mine = await http()
        .get('/bookings/me')
        .set(...auth(student(2)))
        .expect(200);
      expect(bodyOf(mine).data).toMatchObject([{ class: { id } }]);

      const roster = await http()
        .get(`/classes/${id}/bookings`)
        .set(...auth(instructorToken))
        .expect(200);
      expect(bodyOf(roster).data).toMatchObject([{ student: { name: 'Aluno 2' } }]);
    });

    it('409 para inscrição repetida, sem ocupar outra vaga', async () => {
      const id = await createClass(5);
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(0)))
        .expect(201);
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(0)))
        .expect(409);

      expect((await classBody(id)).bookedCount).toBe(1);
    });

    it('inscrições simultâneas nunca passam do número de vagas', async () => {
      const capacity = 2;
      const id = await createClass(capacity);

      const responses = await Promise.all(
        studentTokens.map((token) =>
          http()
            .post(`/classes/${id}/bookings`)
            .set(...auth(token)),
        ),
      );

      const statuses = responses.map((response) => response.status).sort((a, b) => a - b);
      expect(statuses).toEqual([201, 201, 409, 409, 409, 409]);
      expect(await classBody(id)).toMatchObject({ bookedCount: capacity, availableSpots: 0 });
    });

    it('DELETE 204 cancela e libera a vaga; 404 se não estava inscrito', async () => {
      const id = await createClass(1);
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(0)))
        .expect(201);
      await http()
        .delete(`/classes/${id}/bookings/me`)
        .set(...auth(student(0)))
        .expect(204);
      await http()
        .delete(`/classes/${id}/bookings/me`)
        .set(...auth(student(0)))
        .expect(404);

      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(1)))
        .expect(201);
    });

    it('409 ao inscrever ou cancelar depois que a aula começou', async () => {
      const id = await createClass(5);
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(0)))
        .expect(201);
      // Não há rota para criar aula no passado; o horário é movido direto no banco.
      await app
        .get(DataSource)
        .getRepository(GymClass)
        .update({ id }, { startsAt: new Date(Date.now() - DAY_MS / 24) });

      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(1)))
        .expect(409);
      await http()
        .delete(`/classes/${id}/bookings/me`)
        .set(...auth(student(0)))
        .expect(409);
    });

    it('409 ao cancelar a menos de 2h do início; a vaga continua ocupada', async () => {
      const id = await createClass(5, new Date(Date.now() + HOUR_MS).toISOString());
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(0)))
        .expect(201);

      const response = await http()
        .delete(`/classes/${id}/bookings/me`)
        .set(...auth(student(0)))
        .expect(409);

      expect(bodyOf(response).error).toMatchObject({
        message: 'O cancelamento só é permitido até 2h antes do início da aula',
      });
      expect(await classBody(id)).toMatchObject({ bookedCount: 1 });
    });

    it('GET /classes/:id informa o prazo de cancelamento, 2h antes do início', async () => {
      const { startsAt, cancellableUntil } = await classBody(await createClass(5));

      expect(Date.parse(startsAt) - Date.parse(cancellableUntil)).toBe(2 * HOUR_MS);
    });

    it('404 para aula inexistente, 400 para id inválido', async () => {
      await http()
        .post(`/classes/${MISSING_ID}/bookings`)
        .set(...auth(student(0)))
        .expect(404);
      await http()
        .post('/classes/abc/bookings')
        .set(...auth(student(0)))
        .expect(400);
    });

    it('403 para instrutor se inscrever e para aluno ver a lista de inscritos', async () => {
      const id = await createClass(5);
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(instructorToken))
        .expect(403);
      await http()
        .get(`/classes/${id}/bookings`)
        .set(...auth(student(0)))
        .expect(403);
    });
  });

  describe('matrícula ativa exigida para reservar', () => {
    const NO_SUBSCRIPTION = 'Você precisa de uma matrícula ativa para reservar aulas';

    async function setSubscriptionStatus(id: string, status: string): Promise<void> {
      await http()
        .patch(`/subscriptions/${id}/status`)
        .set(...auth(adminToken))
        .send({ status })
        .expect(200);
    }

    it('403 para aluno sem matrícula, sem ocupar vaga', async () => {
      const token = await registerStudent(app, {
        name: 'Sem Matrícula',
        email: 'sem-matricula@gymflow.dev',
        password: PASSWORD,
      });
      const id = await createClass(5);

      const response = await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(token))
        .expect(403);

      expect(bodyOf(response).error.message).toBe(NO_SUBSCRIPTION);
      expect((await classBody(id)).bookedCount).toBe(0);
    });

    it('403 com matrícula suspensa; 201 depois de reativada; cancelar segue liberado', async () => {
      const token = await registerStudent(app, {
        name: 'Suspensa',
        email: 'suspensa@gymflow.dev',
        password: PASSWORD,
      });
      const subscriptionId = await subscribeStudent(app, token, planId);
      const id = await createClass(5);

      await setSubscriptionStatus(subscriptionId, 'suspended');
      const refused = await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(token))
        .expect(403);
      expect(bodyOf(refused).error.message).toBe(NO_SUBSCRIPTION);

      await setSubscriptionStatus(subscriptionId, 'active');
      await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(token))
        .expect(201);

      await setSubscriptionStatus(subscriptionId, 'suspended');
      await http()
        .delete(`/classes/${id}/bookings/me`)
        .set(...auth(token))
        .expect(204);
      expect((await classBody(id)).bookedCount).toBe(0);
    });
  });

  describe('unidade e sala', () => {
    const base = { name: 'Funcional', durationMinutes: 50, capacity: 12 };
    let downtownId: string;

    async function createUnit(name: string): Promise<string> {
      const response = await http()
        .post('/units')
        .set(...auth(adminToken))
        .send({ name })
        .expect(201);
      return String(bodyOf(response).data.id);
    }

    beforeAll(async () => {
      downtownId = await createUnit('Unidade Centro');
    });

    it('201 sem unidade vai para a padrão; a sala é opcional e aparece na reserva', async () => {
      const withoutRoom = await http()
        .post('/classes')
        .set(...auth(instructorToken))
        .send({ ...base, startsAt: inDays(1) })
        .expect(201);
      expect(bodyOf(withoutRoom).data).toMatchObject({
        unit: { id: mainUnitId, name: DEFAULT_UNIT_NAME },
        room: null,
      });

      const withRoom = await http()
        .post('/classes')
        .set(...auth(instructorToken))
        .send({ ...base, startsAt: inDays(1), room: 'Sala 2' })
        .expect(201);
      const id = String(bodyOf(withRoom).data.id);
      const booking = await http()
        .post(`/classes/${id}/bookings`)
        .set(...auth(student(3)))
        .expect(201);
      expect(bodyOf(booking).data).toMatchObject({
        class: { room: 'Sala 2', unit: { name: DEFAULT_UNIT_NAME } },
      });
    });

    it('400 quando o instrutor não atua na unidade; 201 depois de vinculado', async () => {
      const refused = await http()
        .post('/classes')
        .set(...auth(instructorToken))
        .send({ ...base, startsAt: inDays(2), unitId: downtownId })
        .expect(400);
      expect(bodyOf(refused).error.message).toBe('O instrutor não atua nesta unidade');

      await assignInstructorUnits(app, adminToken, instructorId, [mainUnitId, downtownId]);
      const created = await http()
        .post('/classes')
        .set(...auth(instructorToken))
        .send({ ...base, startsAt: inDays(2), unitId: downtownId, room: 'Box' })
        .expect(201);
      expect(bodyOf(created).data).toMatchObject({ unit: { id: downtownId }, room: 'Box' });
      await assignInstructorUnits(app, adminToken, instructorId, [mainUnitId]);
    });

    it('GET /classes?unitId lista só as aulas da unidade; 400 para id inválido', async () => {
      const response = await http()
        .get(`/classes?unitId=${downtownId}`)
        .set(...auth(student(0)))
        .expect(200);
      expect(bodyOf(response).data).toEqual([
        expect.objectContaining({ unit: { id: downtownId, name: 'Unidade Centro' } }),
      ]);

      await http()
        .get('/classes?unitId=nao-e-uuid')
        .set(...auth(student(0)))
        .expect(400);
    });

    it('PATCH troca a unidade e a sala; 400 se o instrutor não atua na nova unidade', async () => {
      const id = await createClass(5);
      await http()
        .patch(`/classes/${id}`)
        .set(...auth(adminToken))
        .send({ unitId: downtownId })
        .expect(400);

      const moved = await http()
        .patch(`/classes/${id}`)
        .set(...auth(adminToken))
        .send({ unitId: downtownId, instructorId: null, room: 'Sala 1' })
        .expect(200);
      expect(bodyOf(moved).data).toMatchObject({
        unit: { id: downtownId },
        instructor: null,
        room: 'Sala 1',
      });

      const cleared = await http()
        .patch(`/classes/${id}`)
        .set(...auth(adminToken))
        .send({ room: null })
        .expect(200);
      expect(bodyOf(cleared).data).toMatchObject({ room: null });
    });

    it('404 para unidade inexistente; 400 para unidade desativada e sala inválida', async () => {
      await http()
        .post('/classes')
        .set(...auth(adminToken))
        .send({ ...base, startsAt: inDays(1), unitId: MISSING_ID })
        .expect(404);

      const inactiveId = await createUnit('Unidade Fechada');
      await http()
        .patch(`/units/${inactiveId}`)
        .set(...auth(adminToken))
        .send({ isActive: false })
        .expect(200);
      await http()
        .post('/classes')
        .set(...auth(adminToken))
        .send({ ...base, startsAt: inDays(1), unitId: inactiveId })
        .expect(400);

      for (const room of ['', 'x'.repeat(41)]) {
        await http()
          .post('/classes')
          .set(...auth(adminToken))
          .send({ ...base, startsAt: inDays(1), room })
          .expect(400);
      }
    });

    it('aula numa unidade desativada continua editável, mesmo reenviando a unidade', async () => {
      const closingId = await createUnit('Unidade em Reforma');
      await assignInstructorUnits(app, adminToken, instructorId, [mainUnitId, closingId]);
      const created = await http()
        .post('/classes')
        .set(...auth(instructorToken))
        .send({ ...base, startsAt: inDays(3), unitId: closingId })
        .expect(201);
      const classId = String(bodyOf(created).data.id);
      await http()
        .patch(`/units/${closingId}`)
        .set(...auth(adminToken))
        .send({ isActive: false })
        .expect(200);

      for (const [token, room] of [
        [instructorToken, 'Sala 3'],
        [adminToken, 'Sala 4'],
      ] as const) {
        const edited = await http()
          .patch(`/classes/${classId}`)
          .set(...auth(token))
          .send({ unitId: closingId, room })
          .expect(200);
        expect(bodyOf(edited).data).toMatchObject({ unit: { id: closingId }, room });
      }

      // Mover outra aula para a unidade desativada continua proibido.
      const other = await http()
        .post('/classes')
        .set(...auth(adminToken))
        .send({ ...base, startsAt: inDays(3) })
        .expect(201);
      await http()
        .patch(`/classes/${String(bodyOf(other).data.id)}`)
        .set(...auth(adminToken))
        .send({ unitId: closingId })
        .expect(400);
      await assignInstructorUnits(app, adminToken, instructorId, [mainUnitId]);
    });

    it('409 ao remover unidade que tem aula', async () => {
      await http()
        .delete(`/units/${downtownId}`)
        .set(...auth(adminToken))
        .expect(409);
    });
  });
});
