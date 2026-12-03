import { INestApplication } from '@nestjs/common';
import request, { type Test } from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { BUSINESS_TIME_ZONE, formatDateInTimeZone } from '../src/common/clock/clock.js';
import { addDays } from '../src/common/dates/add-days.js';
import { GymClass } from '../src/modules/classes/entities/gym-class.entity.js';
import { monthRange } from '../src/modules/reports/overview-period.js';
import { Unit } from '../src/modules/units/entities/unit.entity.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createTestPlan,
  defaultUnitId,
  login,
  registerStudent,
  subscribeStudent,
} from './support/e2e-app.js';

const PRICE = 9990;
const DAY_MS = 86_400_000;

describe('Visão geral do admin (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let studentToken: string;
  let lateDueDate: string;

  const overview = (token: string, query = ''): Test =>
    request(app.getHttpServer())
      .get(`/reports/overview${query}`)
      .set('Authorization', `Bearer ${token}`);
  const sql = (query: string, parameters: unknown[]): Promise<unknown> =>
    app.get(DataSource).query(query, parameters);

  async function enroll(name: string, planId: string): Promise<{ token: string; id: string }> {
    const token = await registerStudent(app, {
      name,
      email: `${name.toLowerCase()}.relatorio@gymflow.dev`,
      password: 'senha-forte-123',
    });
    return { token, id: await subscribeStudent(app, token, planId) };
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    const planId = await createTestPlan(app, adminToken);
    const otherPlanId = await createTestPlan(app, adminToken);
    studentToken = (await enroll('Ana', planId)).token;
    // Bia contrata e troca de plano: a troca não conta como matrícula nova.
    const bia = await enroll('Bia', planId);
    await request(app.getHttpServer())
      .post(`/subscriptions/${bia.id}/plan-change`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ planId: otherPlanId })
      .expect(201);
    // Caio tem a primeira mensalidade vencida há 40 dias: inadimplente.
    const caio = await enroll('Caio', planId);
    const today = formatDateInTimeZone(new Date(), BUSINESS_TIME_ZONE);
    lateDueDate = addDays(today, -40);
    await sql(
      `UPDATE "invoices" SET "due_date" = $1 WHERE "subscription_id" = $2 AND "due_date" = $3`,
      [lateDueDate, caio.id, today],
    );
    // Spinning lotado no mesmo horário em 3 dias: gera a dica.
    const classes = app.get(DataSource).getRepository(GymClass);
    const now = Date.now();
    const unitId = await defaultUnitId(app);
    await classes.save(
      [1, 2, 3].map((daysAgo) => ({
        name: 'Spinning',
        unitId,
        startsAt: new Date(now - daysAgo * DAY_MS),
        durationMinutes: 45,
        capacity: 10,
        bookedCount: 10,
      })),
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it('401 sem sessão, 403 para aluno e 400 para unidade inválida', async () => {
    await request(app.getHttpServer()).get('/reports/overview').expect(401);
    await overview(studentToken).expect(403);
    await overview(adminToken, '?unitId=abc').expect(400);
  });

  it('200 com KPIs, tendências, mensalidades a receber e ocupação', async () => {
    const response = await overview(adminToken).expect(200);
    const today = formatDateInTimeZone(new Date(), BUSINESS_TIME_ZONE);
    const month = monthRange(today);
    const inPreviousMonth = lateDueDate >= month.previousStart && lateDueDate < month.start;

    const data = bodyOf(response).data;
    expect(data).toMatchObject({
      month: today.slice(0, 7),
      subscriptions: { active: 3, open: 3, overdue: 1, newThisMonth: 3 },
      // Ana e a matrícula antiga da Bia vencem hoje (a da Bia segue cobrada: o mês já começou).
      revenue: {
        currentMonthCents: 2 * PRICE,
        previousMonthCents: inPreviousMonth ? PRICE : 0,
      },
      upcomingInvoices: [
        { studentName: 'Caio', dueDate: lateDueDate, situation: 'overdue' },
        { studentName: 'Ana', dueDate: today, situation: 'pending', amountCents: PRICE },
      ],
      occupancy: {
        averagePercent: 100,
        modalities: [{ name: 'Spinning', percent: 100 }],
      },
    });
    const tip: unknown = Reflect.get(Object(data.occupancy), 'tip');
    expect(tip).toMatch(/^Spinning das \d{2}:\d{2} lotou em 3 dos últimos 7 dias/);
  });

  it('filtra matrículas, mensalidades e aulas pela unidade', async () => {
    const unitId = await defaultUnitId(app);
    const same = await overview(adminToken, `?unitId=${unitId}`).expect(200);
    expect(bodyOf(same).data).toMatchObject({ subscriptions: { active: 3 } });

    const other = await app.get(DataSource).getRepository(Unit).save({ name: 'Outra unidade' });
    const empty = await overview(adminToken, `?unitId=${other.id}`).expect(200);
    expect(bodyOf(empty).data).toMatchObject({
      subscriptions: { active: 0, open: 0, overdue: 0, newThisMonth: 0 },
      revenue: { currentMonthCents: 0, previousMonthCents: 0 },
      upcomingInvoices: [],
      occupancy: { averagePercent: null, modalities: [], tip: null },
    });
  });
});
