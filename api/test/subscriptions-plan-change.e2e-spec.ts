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

const MISSING_ID = '00000000-0000-4000-8000-000000000000';

type InvoiceRow = { status: string; late: boolean };

describe('Troca de plano da matrícula (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let studentToken: string;
  let currentPlanId: string;
  let nextPlanId: string;
  let subscriptionId: string;
  // Valor da primeira mensalidade nova na prévia; a troca tem de gravar o mesmo.
  let expectedFirstInvoice: number;

  const changePlan = (id: string, planId: unknown, token = adminToken): Test =>
    request(app.getHttpServer())
      .post(`/subscriptions/${id}/plan-change`)
      .set('Authorization', `Bearer ${token}`)
      .send({ planId });
  const sql = (query: string, parameters: unknown[]): Promise<unknown> =>
    app.get(DataSource).query(query, parameters);

  async function invoicesOf(id: string): Promise<InvoiceRow[]> {
    const rows = await sql(
      `SELECT "status", "due_date" < CURRENT_DATE AS "late" FROM "invoices"
       WHERE "subscription_id" = $1 ORDER BY "due_date"`,
      [id],
    );
    if (!Array.isArray(rows)) {
      throw new Error('consulta sem linhas');
    }
    return rows.map((row: unknown) => ({
      status: String(Reflect.get(Object(row), 'status')),
      late: Reflect.get(Object(row), 'late') === true,
    }));
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    currentPlanId = await createTestPlan(app, adminToken);
    nextPlanId = await createTestPlan(app, adminToken);
    // 30,00 a mais por mês que o plano atual (99,90).
    await request(app.getHttpServer())
      .patch(`/plans/${nextPlanId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ monthlyPriceCents: 12990 })
      .expect(200);
    studentToken = await registerStudent(app, {
      name: 'Gil',
      email: 'gil.troca@gymflow.dev',
      password: 'senha-forte-123',
    });
    subscriptionId = await subscribeStudent(app, studentToken, currentPlanId);
    // A primeira mensalidade (vence no dia da contratação) passa a estar atrasada.
    await sql(
      `UPDATE "invoices" SET "due_date" = "due_date" - 5
       WHERE "subscription_id" = $1
         AND "due_date" = (SELECT MIN("due_date") FROM "invoices" WHERE "subscription_id" = $1)`,
      [subscriptionId],
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it('400 com plano inválido, 404 com matrícula ou plano inexistentes', async () => {
    await changePlan(subscriptionId, 'abc').expect(400);
    await changePlan(subscriptionId, undefined).expect(400);
    await changePlan(MISSING_ID, nextPlanId).expect(404);
    await changePlan(subscriptionId, MISSING_ID).expect(404);
  });

  it('409 para o mesmo plano e 400 para plano que não está ativo', async () => {
    await changePlan(subscriptionId, currentPlanId).expect(409);
    const draftPlanId = await createTestPlan(app, adminToken);
    await request(app.getHttpServer())
      .patch(`/plans/${draftPlanId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'inactive' })
      .expect(200);

    await changePlan(subscriptionId, draftPlanId).expect(400);
  });

  it('401 sem token e 404 para outro aluno', async () => {
    await request(app.getHttpServer())
      .post(`/subscriptions/${subscriptionId}/plan-change`)
      .send({ planId: nextPlanId })
      .expect(401);
    const otherToken = await registerStudent(app, {
      name: 'Hugo',
      email: 'hugo.troca@gymflow.dev',
      password: 'senha-forte-123',
    });
    await changePlan(subscriptionId, nextPlanId, otherToken).expect(404);
  });

  it('200 prévia: diferença proporcional, cobrada no próximo vencimento', async () => {
    const response = await request(app.getHttpServer())
      .get(`/subscriptions/${subscriptionId}/plan-change-preview?planId=${nextPlanId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const preview = bodyOf(response).data;

    expect(preview).toMatchObject({
      currentPlan: { id: currentPlanId, monthlyPriceCents: 9990 },
      newPlan: { id: nextPlanId, monthlyPriceCents: 12990 },
    });
    // O mês corrente começou há 5 dias (primeira mensalidade adiantada no setup): falta a maior parte.
    const { prorationCents, firstInvoiceCents } = preview;
    if (typeof prorationCents !== 'number' || typeof firstInvoiceCents !== 'number') {
      throw new Error('prévia sem valores');
    }
    expect(prorationCents).toBeGreaterThan(2000);
    expect(prorationCents).toBeLessThan(3000);
    expect(firstInvoiceCents).toBe(12990 + prorationCents);
    expectedFirstInvoice = firstInvoiceCents;
    await request(app.getHttpServer())
      .get(`/subscriptions/${subscriptionId}/plan-change-preview?planId=abc`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(400);
  });

  it('201 encerra a atual, mantém a vencida cobrada e cria a nova no plano escolhido', async () => {
    const response = await changePlan(subscriptionId, nextPlanId).expect(201);
    const created = bodyOf(response).data;

    expect(created.id).not.toBe(subscriptionId);
    expect(created).toMatchObject({ status: 'active', plan: { id: nextPlanId } });
    const firstInvoice = await sql(
      `SELECT "amount_cents" AS "amount" FROM "invoices" WHERE "subscription_id" = $1
       ORDER BY "due_date" LIMIT 1`,
      [created.id],
    );
    expect(firstInvoice).toEqual([{ amount: expectedFirstInvoice }]);
    const old = await request(app.getHttpServer())
      .get(`/subscriptions/${subscriptionId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(bodyOf(old).data.status).toBe('cancelled');
    const invoices = await invoicesOf(subscriptionId);
    expect(invoices.filter((invoice) => invoice.late)).toEqual([{ status: 'pending', late: true }]);
    expect(invoices.filter((invoice) => !invoice.late).map(({ status }) => status)).toEqual([
      'cancelled',
      'cancelled',
    ]);
  });

  it('409 para matrícula já encerrada', async () => {
    await changePlan(subscriptionId, currentPlanId).expect(409);
  });
});
