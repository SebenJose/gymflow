import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import type { MockInstance } from 'vitest';
import { AUTH_THROTTLE_LIMIT } from '../src/modules/auth/auth-throttle.js';
import { REVOKED_SESSION_MESSAGE } from '../src/modules/auth/active-user.guard.js';
import { INVALID_RESET_LINK_MESSAGE } from '../src/modules/auth/password-reset.service.js';
import { Mailer, type MailMessage } from '../src/modules/mail/mailer.js';
import { ADMIN, bodyOf, createE2eApp, login, registerStudent } from './support/e2e-app.js';

const STUDENT = { name: 'Ana Aluna', email: 'ana@gymflow.dev', password: 'senha-forte-123' };
const NEW_PASSWORD = 'senha-nova-456';
const TOKEN_IN_LINK = /\/redefinir-senha\?token=([A-Za-z0-9_-]{43})/;
const MS_PER_SECOND = 1000;

/** Token do link enviado no e-mail capturado. */
function tokenFrom(message: MailMessage | undefined): string {
  const token = TOKEN_IN_LINK.exec(message?.text ?? '')?.[1];
  if (token === undefined) {
    throw new Error('e-mail sem link de redefinição');
  }
  return token;
}

/** Espera virar o segundo: o `iat` do JWT tem resolução de 1 s. */
async function waitNextSecond(): Promise<void> {
  const remaining = MS_PER_SECOND - (Date.now() % MS_PER_SECOND) + 10;
  await new Promise((resolve) => setTimeout(resolve, remaining));
}

describe('Recuperar senha (e2e)', () => {
  let app: INestApplication<App>;
  let send: MockInstance<Mailer['send']>;

  function forgot(email: string): request.Test {
    return request(app.getHttpServer()).post('/auth/forgot-password').send({ email });
  }

  function reset(token: string, password = NEW_PASSWORD): request.Test {
    return request(app.getHttpServer()).post('/auth/reset-password').send({ token, password });
  }

  /** Pede o link para o e-mail e devolve o token capturado (sem rede: o envio é substituído). */
  async function requestToken(email: string): Promise<string> {
    send.mockClear();
    await forgot(email).expect(204);
    expect(send).toHaveBeenCalledTimes(1);
    return tokenFrom(send.mock.calls[0]?.[0]);
  }

  /** Libera um novo envio já, sem esperar o intervalo de 60 s entre pedidos. */
  async function skipEmailInterval(): Promise<void> {
    await app
      .get(DataSource)
      .query(`UPDATE password_reset_tokens SET created_at = created_at - interval '2 minutes'`);
  }

  beforeAll(async () => {
    app = await createE2eApp();
    send = vi.spyOn(app.get(Mailer), 'send').mockResolvedValue();
    await registerStudent(app, STUDENT);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    send.mockClear();
    await app.get(DataSource).query('DELETE FROM password_reset_tokens');
  });

  describe('POST /auth/forgot-password', () => {
    it('204 sem envio quando o e-mail não está cadastrado', async () => {
      await forgot('ninguem@gymflow.dev').expect(204);
      expect(send).not.toHaveBeenCalled();
    });

    it('204 e envia o link de redefinição ao e-mail cadastrado', async () => {
      await forgot(STUDENT.email.toUpperCase()).expect(204);

      expect(send).toHaveBeenCalledTimes(1);
      const message = send.mock.calls[0]?.[0];
      expect(message?.to).toBe(STUDENT.email);
      expect(message?.text).toMatch(/^.*http:\/\/localhost:3000\/redefinir-senha\?token=/m);
      expect(tokenFrom(message)).toHaveLength(43);
    });

    it('400 com e-mail em formato inválido', async () => {
      const response = await forgot('invalido').expect(400);
      expect(bodyOf(response).error.details).toEqual(['Informe um e-mail válido']);
    });

    it('não envia de novo antes de 60 s, mas responde 204', async () => {
      await requestToken(STUDENT.email);
      send.mockClear();

      await forgot(STUDENT.email).expect(204);
      expect(send).not.toHaveBeenCalled();
    });

    it('um token novo invalida o anterior', async () => {
      const first = await requestToken(STUDENT.email);
      await skipEmailInterval();
      const second = await requestToken(STUDENT.email);

      await reset(first, 'outra-senha-789').expect(400);
      await reset(second, STUDENT.password).expect(204);
    });
  });

  describe('POST /auth/reset-password', () => {
    it('204, a senha nova vale, a antiga não, e o token não pode ser reusado', async () => {
      const token = await requestToken(STUDENT.email);

      await reset(token).expect(204);

      await login(app, { email: STUDENT.email, password: NEW_PASSWORD });
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: STUDENT.email, password: STUDENT.password })
        .expect(401);
      const again = await reset(token, 'mais-uma-senha-1').expect(400);
      expect(bodyOf(again).error.message).toBe(INVALID_RESET_LINK_MESSAGE);

      // Volta a senha original para os próximos testes.
      await skipEmailInterval();
      await reset(await requestToken(STUDENT.email), STUDENT.password).expect(204);
    });

    it('derruba as sessões abertas antes; o login seguinte funciona', async () => {
      const oldSession = await login(app, STUDENT);
      await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${oldSession}`)
        .expect(200);
      const token = await requestToken(STUDENT.email);
      await waitNextSecond();

      await reset(token, STUDENT.password).expect(204);
      // Login logo em seguida, possivelmente no mesmo segundo da redefinição.
      const newSession = await login(app, STUDENT);

      const revoked = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${oldSession}`)
        .expect(401);
      expect(bodyOf(revoked).error.message).toBe(REVOKED_SESSION_MESSAGE);
      await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${newSession}`)
        .expect(200);
    });

    it('400 com token expirado', async () => {
      const token = await requestToken(STUDENT.email);
      await app
        .get(DataSource)
        .query(`UPDATE password_reset_tokens SET expires_at = now() - interval '1 second'`);

      const response = await reset(token).expect(400);
      expect(bodyOf(response).error.message).toBe(INVALID_RESET_LINK_MESSAGE);
    });

    it('400 com token desconhecido ou fora do formato', async () => {
      await reset('B'.repeat(43)).expect(400);
      const malformed = await reset('curto').expect(400);
      expect(bodyOf(malformed).error.details).toEqual([INVALID_RESET_LINK_MESSAGE]);
    });

    it('400 com senha curta, sem consumir o token', async () => {
      const token = await requestToken(STUDENT.email);

      const response = await reset(token, '123').expect(400);
      expect(bodyOf(response).error.details).toEqual(['A senha deve ter no mínimo 8 caracteres']);
      await reset(token, STUDENT.password).expect(204);
    });

    it('conta inativa não recebe o link nem redefine com um token já emitido', async () => {
      const token = await requestToken(STUDENT.email);
      const adminToken = await login(app, ADMIN);
      const me = await login(app, STUDENT);
      const profile = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${me}`)
        .expect(200);
      const studentId = bodyOf(profile).data.id;
      if (typeof studentId !== 'string') {
        throw new Error('usuário sem id');
      }
      await request(app.getHttpServer())
        .patch(`/users/${studentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false })
        .expect(200);

      await reset(token).expect(400);
      await skipEmailInterval();
      send.mockClear();
      await forgot(STUDENT.email).expect(204);
      expect(send).not.toHaveBeenCalled();
    });
  });
});

describe('Recuperar senha: limite de tentativas (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createE2eApp({ authThrottling: true });
    vi.spyOn(app.get(Mailer), 'send').mockResolvedValue();
  });

  afterAll(async () => {
    await app.close();
  });

  it('429 quando estoura o limite de pedidos', async () => {
    for (let attempt = 0; attempt < AUTH_THROTTLE_LIMIT; attempt += 1) {
      await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({ email: 'ninguem@gymflow.dev' })
        .expect(204);
    }

    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email: 'ninguem@gymflow.dev' })
      .expect(429);
  });
});
