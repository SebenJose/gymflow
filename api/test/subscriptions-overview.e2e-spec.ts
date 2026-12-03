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

type Situation = 'active' | 'pending' | 'overdue' | 'suspended' | 'cancelled';

describe('Resumo e lista paginada de matrículas (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let studentToken: string;
  const idsBySituation = new Map<Situation, string>();

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const asAdmin = (path: string): Test =>
    http().get(path).set('Authorization', `Bearer ${adminToken}`);
  const sql = (query: string, parameters: unknown[]): Promise<unknown> =>
    app.get(DataSource).query(query, parameters);

  /** A primeira mensalidade vence no dia da contratação; aqui ela passa a ter vencido há N dias. */
  async function makeFirstInvoiceLate(subscriptionId: string, days: number): Promise<void> {
    await sql(
      `UPDATE "invoices" SET "due_date" = "due_date" - $2::int
       WHERE "subscription_id" = $1
         AND "due_date" = (SELECT MIN("due_date") FROM "invoices" WHERE "subscription_id" = $1)`,
      [subscriptionId, days],
    );
  }

  async function changeStatus(subscriptionId: string, status: string): Promise<void> {
    await http()
      .patch(`/subscriptions/${subscriptionId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status })
      .expect(200);
  }

  async function enrollStudent(name: string, planId: string): Promise<string> {
    const token = await registerStudent(app, {
      name,
      email: `${name.toLowerCase()}@gymflow.dev`,
      password: 'senha-forte-123',
    });
    studentToken = token;
    return subscribeStudent(app, token, planId);
  }

  function itemIds(data: unknown): string[] {
    if (typeof data !== 'object' || data === null || !('items' in data)) {
      throw new Error('página sem itens');
    }
    const { items } = data;
    if (!Array.isArray(items)) {
      throw new Error('itens inválidos');
    }
    return items.map((item: unknown) => {
      if (
        typeof item === 'object' &&
        item !== null &&
        'id' in item &&
        typeof item.id === 'string'
      ) {
        return item.id;
      }
      throw new Error('item sem id');
    });
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    const planId = await createTestPlan(app, adminToken);

    idsBySituation.set('active', await enrollStudent('Ana', planId));
    const pending = await enrollStudent('Bia', planId);
    await makeFirstInvoiceLate(pending, 30);
    idsBySituation.set('pending', pending);
    const overdue = await enrollStudent('Caio', planId);
    await makeFirstInvoiceLate(overdue, 31);
    idsBySituation.set('overdue', overdue);
    const suspended = await enrollStudent('Eva', planId);
    await changeStatus(suspended, 'suspended');
    idsBySituation.set('suspended', suspended);
    const cancelled = await enrollStudent('Duda', planId);
    await changeStatus(cancelled, 'cancelled');
    idsBySituation.set('cancelled', cancelled);
    // Cancelada há mais de 30 dias: aparece na lista, mas fica fora do cartão do resumo.
    const oldCancelled = await enrollStudent('Fabio', planId);
    await changeStatus(oldCancelled, 'cancelled');
    await sql(
      `UPDATE "subscriptions" SET "cancelled_at" = now() - interval '31 days' WHERE "id" = $1`,
      [oldCancelled],
    );
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /subscriptions/summary', () => {
    it('200 conta ativas, pendentes (até 30 dias), inadimplentes e canceladas em 30 dias', async () => {
      const response = await asAdmin('/subscriptions/summary').expect(200);

      expect(bodyOf(response).data).toEqual({
        active: 1,
        pending: 1,
        overdue: 1,
        cancelledRecently: 1,
      });
    });

    it('200 respeita o filtro de unidade', async () => {
      const response = await asAdmin(`/subscriptions/summary?unitId=${MISSING_ID}`).expect(200);

      expect(bodyOf(response).data).toEqual({
        active: 0,
        pending: 0,
        overdue: 0,
        cancelledRecently: 0,
      });
    });

    it('400 com filtro inválido, 403 para aluno e 401 sem token', async () => {
      await asAdmin('/subscriptions/summary?planId=abc').expect(400);
      await http()
        .get('/subscriptions/summary')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);
      await http().get('/subscriptions/summary').expect(401);
    });
  });

  describe('GET /subscriptions/search', () => {
    it.each(['active', 'pending', 'overdue', 'suspended', 'cancelled'] as const)(
      '200 filtra pela situação %s e a devolve em cada item',
      async (situation) => {
        const response = await asAdmin(`/subscriptions/search?situation=${situation}`).expect(200);
        const data = bodyOf(response).data;

        if (situation === 'cancelled') {
          expect(data.total).toBe(2);
        } else {
          expect(itemIds(data)).toEqual([idsBySituation.get(situation)]);
        }
        expect(data.items).toEqual(
          expect.arrayContaining([expect.objectContaining({ situation })]),
        );
      },
    );

    it('200 pagina do mais novo para o mais antigo, com o total', async () => {
      const first = bodyOf(await asAdmin('/subscriptions/search?pageSize=4').expect(200)).data;
      const second = bodyOf(
        await asAdmin('/subscriptions/search?pageSize=4&page=2').expect(200),
      ).data;

      expect(first).toMatchObject({ total: 6, page: 1, pageSize: 4 });
      expect(itemIds(first)).toHaveLength(4);
      expect(itemIds(second)).toHaveLength(2);
      expect(itemIds(first)).not.toContain(itemIds(second)[0]);
    });

    it('200 sem itens depois da última página', async () => {
      const data = bodyOf(await asAdmin('/subscriptions/search?page=9').expect(200)).data;

      expect(data).toMatchObject({ items: [], total: 6, page: 9, pageSize: 20 });
    });

    it('200 combina busca e situação', async () => {
      const response = await asAdmin('/subscriptions/search?search=bia&situation=pending').expect(
        200,
      );

      expect(itemIds(bodyOf(response).data)).toEqual([idsBySituation.get('pending')]);
    });

    it('400 com página, tamanho ou situação inválidos', async () => {
      for (const query of ['page=0', 'page=abc', 'pageSize=101', 'situation=atrasada']) {
        await asAdmin(`/subscriptions/search?${query}`).expect(400);
      }
    });

    it('403 para aluno e 401 sem token', async () => {
      await http()
        .get('/subscriptions/search')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);
      await http().get('/subscriptions/search').expect(401);
    });
  });

  it('GET /subscriptions também traz a situação e filtra por ela', async () => {
    const response = await asAdmin('/subscriptions?situation=overdue').expect(200);

    expect(bodyOf(response).data).toEqual([
      expect.objectContaining({ id: idsBySituation.get('overdue'), situation: 'overdue' }),
    ]);
  });
});
