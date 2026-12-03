import { INestApplication } from '@nestjs/common';
import request, { type Test } from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createTestPlan,
  login,
  registerStudent,
  subscribeStudent,
} from './support/e2e-app.js';

describe('Troca e cancelamento do plano pelo aluno (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let anaToken: string;
  let biaToken: string;
  let planId: string;
  let otherPlanId: string;
  let anaSubscriptionId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const changePlan = (id: string, token: string): Test =>
    http()
      .post(`/subscriptions/${id}/plan-change`)
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: otherPlanId });
  const preview = (id: string, token: string): Test =>
    http()
      .get(`/subscriptions/${id}/plan-change-preview?planId=${otherPlanId}`)
      .set('Authorization', `Bearer ${token}`);
  const cancel = (id: string, token: string): Test =>
    http().post(`/subscriptions/${id}/cancellation`).set('Authorization', `Bearer ${token}`);
  const sql = (query: string, parameters: unknown[]): Promise<unknown> =>
    app.get(DataSource).query(query, parameters);

  async function enroll(name: string): Promise<{ token: string; subscriptionId: string }> {
    const token = await registerStudent(app, {
      name,
      email: `${name.toLowerCase()}.plano@gymflow.dev`,
      password: 'senha-forte-123',
    });
    return { token, subscriptionId: await subscribeStudent(app, token, planId) };
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    planId = await createTestPlan(app, adminToken);
    otherPlanId = await createTestPlan(app, adminToken);
    const ana = await enroll('Ana');
    anaToken = ana.token;
    anaSubscriptionId = ana.subscriptionId;
    biaToken = (await enroll('Bia')).token;
  });

  afterAll(async () => {
    await app.close();
  });

  it('404 para a matrícula de outro aluno e 403 do admin no cancelamento', async () => {
    await preview(anaSubscriptionId, biaToken).expect(404);
    await changePlan(anaSubscriptionId, biaToken).expect(404);
    await cancel(anaSubscriptionId, biaToken).expect(404);
    await cancel(anaSubscriptionId, adminToken).expect(403);
    await http().post(`/subscriptions/${anaSubscriptionId}/cancellation`).expect(401);
  });

  it('200 prévia e 201 troca da própria matrícula', async () => {
    const quote = await preview(anaSubscriptionId, anaToken).expect(200);
    expect(bodyOf(quote).data).toMatchObject({ newPlan: { id: otherPlanId } });

    const response = await changePlan(anaSubscriptionId, anaToken).expect(201);
    const created = bodyOf(response).data;
    expect(created).toMatchObject({ status: 'active', plan: { id: otherPlanId } });
    if (typeof created.id !== 'string') {
      throw new Error('matrícula sem id');
    }
    anaSubscriptionId = created.id;
  });

  it('200 cancela com acesso até a véspera do próximo vencimento, e 409 de novo', async () => {
    const response = await cancel(anaSubscriptionId, anaToken).expect(200);
    const firstDue = await sql(
      `SELECT (MIN("due_date") - 1)::text AS "day" FROM "invoices" WHERE "subscription_id" = $1`,
      [anaSubscriptionId],
    );

    expect(firstDue).toEqual([{ day: bodyOf(response).data.accessUntil }]);
    expect(bodyOf(response).data.status).toBe('cancelled');
    const open = await sql(
      `SELECT COUNT(*)::int AS "count" FROM "invoices"
       WHERE "subscription_id" = $1 AND "status" = 'pending'`,
      [anaSubscriptionId],
    );
    expect(open).toEqual([{ count: 0 }]);
    await cancel(anaSubscriptionId, anaToken).expect(409);
  });

  it('409 para matrícula suspensa: troca e cancelamento ficam com a recepção', async () => {
    const caio = await enroll('Caio');
    await http()
      .patch(`/subscriptions/${caio.subscriptionId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'suspended' })
      .expect(200);

    await changePlan(caio.subscriptionId, caio.token).expect(409);
    await cancel(caio.subscriptionId, caio.token).expect(409);
  });

  it('409 com mensalidade em atraso para o aluno; o admin ainda consulta a troca', async () => {
    const duda = await enroll('Duda');
    // A primeira mensalidade vence no dia da contratação; passa a ter vencido ontem.
    await sql(
      `UPDATE "invoices" SET "due_date" = "due_date" - 1
       WHERE "subscription_id" = $1 AND "due_date" = (
         SELECT MIN("due_date") FROM "invoices" WHERE "subscription_id" = $1)`,
      [duda.subscriptionId],
    );

    const refused = await preview(duda.subscriptionId, duda.token).expect(409);
    expect(bodyOf(refused).error?.message).toMatch(/mensalidade em atraso/);
    await changePlan(duda.subscriptionId, duda.token).expect(409);
    await cancel(duda.subscriptionId, duda.token).expect(409);
    await preview(duda.subscriptionId, adminToken).expect(200);
  });
});
