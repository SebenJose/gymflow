import { INestApplication } from '@nestjs/common';
import request, { type Test } from 'supertest';
import { App } from 'supertest/types.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createTestPlan,
  login,
  registerStudent,
  subscribeStudent,
} from './support/e2e-app.js';

type Item = { id: string; type: string; title: string; body: string; readAt: string | null };

function itemsOf(data: Record<string, unknown>): Item[] {
  const { items } = data;
  if (!Array.isArray(items)) throw new Error('lista sem itens');
  return items.map((item: unknown): Item => {
    if (typeof item !== 'object' || item === null) throw new Error('item inválido');
    const field = (name: string): unknown => Reflect.get(item, name);
    const readAt = field('readAt');
    return {
      id: String(field('id')),
      type: String(field('type')),
      title: String(field('title')),
      body: String(field('body')),
      readAt: typeof readAt === 'string' ? readAt : null,
    };
  });
}

describe('Notificações (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let anaToken: string;
  let subscriptionId: string;
  let otherPlanId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (test: Test, token: string): Test => test.set('Authorization', `Bearer ${token}`);
  async function list(token: string): Promise<{ items: Item[]; unreadCount: unknown }> {
    const response = await auth(http().get('/notifications'), token).expect(200);
    const { data } = bodyOf(response);
    return { items: itemsOf(data), unreadCount: data.unreadCount };
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    const planId = await createTestPlan(app, adminToken);
    otherPlanId = await createTestPlan(app, adminToken);
    anaToken = await registerStudent(app, {
      name: 'Ana',
      email: 'ana.avisos@gymflow.dev',
      password: 'senha-forte-123',
    });
    subscriptionId = await subscribeStudent(app, anaToken, planId);
  });

  afterAll(async () => {
    await app.close();
  });

  it('401 sem sessão', async () => {
    await http().get('/notifications').expect(401);
    await http().post('/notifications/read-all').expect(401);
  });

  it('a contratação avisa o admin', async () => {
    const { items, unreadCount } = await list(adminToken);
    expect(unreadCount).toBe(1);
    expect(items.map(({ type }) => type)).toEqual(['subscription_created']);
    expect(items[0]?.body).toMatch(/^Ana contratou o plano /);
  });

  it('o aluno recebe o lembrete da mensalidade uma vez só', async () => {
    await list(anaToken);
    const { items } = await list(anaToken);
    const reminders = items.filter(({ type }) => type === 'invoice_due_soon');
    expect(reminders).toHaveLength(1);
    expect(reminders[0]?.body).toMatch(/vence hoje\.$/);
  });

  it('ações da recepção avisam o aluno; a do aluno avisa o admin', async () => {
    const detail = await auth(http().get(`/subscriptions/${subscriptionId}`), adminToken).expect(
      200,
    );
    const { invoices } = bodyOf(detail).data;
    const first: unknown = Array.isArray(invoices) ? invoices[0] : undefined;
    const invoiceId: unknown =
      typeof first === 'object' && first !== null ? Reflect.get(first, 'id') : null;
    if (typeof invoiceId !== 'string') throw new Error('mensalidade sem id');
    await auth(http().patch(`/invoices/${invoiceId}/pay`), adminToken).expect(200);
    await auth(http().patch(`/subscriptions/${subscriptionId}/status`), adminToken)
      .send({ status: 'suspended' })
      .expect(200);

    const ana = await list(anaToken);
    expect(ana.items.map(({ type }) => type)).toEqual(
      expect.arrayContaining(['payment_registered', 'status_changed']),
    );

    await auth(http().patch(`/subscriptions/${subscriptionId}/status`), adminToken)
      .send({ status: 'active' })
      .expect(200);
    await auth(http().post(`/subscriptions/${subscriptionId}/plan-change`), anaToken)
      .send({ planId: otherPlanId })
      .expect(201);
    const admin = await list(adminToken);
    expect(admin.items[0]).toMatchObject({
      type: 'plan_changed_by_student',
      title: 'Troca de plano',
    });
  });

  it('marca como lida só a própria notificação, e todas de uma vez', async () => {
    const before = await list(anaToken);
    const [first] = before.items;
    if (first === undefined) throw new Error('sem notificações');

    await auth(http().patch(`/notifications/${first.id}/read`), adminToken).expect(404);
    await auth(http().patch('/notifications/abc/read'), anaToken).expect(400);
    await auth(http().patch(`/notifications/${first.id}/read`), anaToken).expect(204);
    const after = await list(anaToken);
    expect(after.unreadCount).toBe(Number(before.unreadCount) - 1);

    await auth(http().post('/notifications/read-all'), anaToken).expect(204);
    expect((await list(anaToken)).unreadCount).toBe(0);
  });
});
