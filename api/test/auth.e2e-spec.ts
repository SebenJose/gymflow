import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import { AUTH_THROTTLE_LIMIT, AUTH_THROTTLE_MESSAGE } from '../src/modules/auth/auth-throttle.js';
import { ADMIN, bodyOf, createE2eApp, login as loginAs } from './support/e2e-app.js';

const SAO_PAULO_UTC_OFFSET_MINUTES = 180;
const ONE_MINUTE_MS = 60_000;
const PASSWORD_MAX_BYTES = 72;
const STUDENT = { name: 'Ana Aluna', email: 'ana@gymflow.dev', password: 'senha-forte-123' };

describe('Auth e usuários (e2e)', () => {
  let app: INestApplication<App>;

  function login(email: string, password: string): Promise<string> {
    return loginAs(app, { email, password });
  }

  beforeAll(async () => {
    app = await createE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/register', () => {
    it('201 cria um aluno e não expõe a senha', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(STUDENT)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        data: { user: { email: STUDENT.email, role: UserRole.Student } },
      });
      expect(typeof bodyOf(response).data.accessToken).toBe('string');
      expect(bodyOf(response).data.user).not.toHaveProperty('passwordHash');
      expect(bodyOf(response).data.user).not.toHaveProperty('password');
    });

    it('409 quando o e-mail já está cadastrado (sem diferenciar maiúsculas)', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ ...STUDENT, email: STUDENT.email.toUpperCase() })
        .expect(409);
    });

    it('400 com os erros de validação em details', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ name: '', email: 'invalido', password: '123' })
        .expect(400);

      expect(bodyOf(response).error.details).toEqual(
        expect.arrayContaining(['Informe um e-mail válido']),
      );
    });

    it('400 quando o corpo tem campos não permitidos', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ ...STUDENT, email: 'outro@gymflow.dev', role: UserRole.Admin })
        .expect(400);
    });
  });

  describe('POST /auth/login', () => {
    it('200 retorna o token com credenciais válidas', async () => {
      await expect(login(STUDENT.email, STUDENT.password)).resolves.toEqual(expect.any(String));
    });

    it('401 com senha errada', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: STUDENT.email, password: 'senha-errada' })
        .expect(401);
    });

    it('401 com e-mail inexistente', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'ninguem@gymflow.dev', password: STUDENT.password })
        .expect(401);
    });
  });

  describe('GET /users/me', () => {
    it('401 sem token', async () => {
      await request(app.getHttpServer()).get('/users/me').expect(401);
    });

    it('401 com token inválido', async () => {
      await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', 'Bearer token-falso')
        .expect(401);
    });

    it('200 retorna o usuário do token', async () => {
      const token = await login(STUDENT.email, STUDENT.password);

      const response = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({ email: STUDENT.email, role: UserRole.Student });
    });

    it('200 retorna createdAt no instante real, sem deslocamento de fuso', async () => {
      // Garante que o teste roda fora de UTC; em UTC o bug de fuso não apareceria.
      expect(new Date().getTimezoneOffset()).toBe(SAO_PAULO_UTC_OFFSET_MINUTES);
      const token = await login(STUDENT.email, STUDENT.password);

      const response = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const createdAt = Date.parse(String(bodyOf(response).data.createdAt));
      expect(Math.abs(Date.now() - createdAt)).toBeLessThan(ONE_MINUTE_MS);
    });
  });

  describe('GET /users (somente admin)', () => {
    it('403 para aluno', async () => {
      const token = await login(STUDENT.email, STUDENT.password);

      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('200 para admin, sem expor senhas', async () => {
      const token = await login(ADMIN.email, ADMIN.password);

      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(bodyOf(response).data).toHaveLength(2);
      expect(JSON.stringify(response.body)).not.toContain('passwordHash');
    });
  });

  // Depois da contagem de usuários acima, porque o caso válido cadastra mais um aluno.
  describe('POST /auth/register — tamanho da senha em bytes', () => {
    it('201 com 72 caracteres ASCII (72 bytes), e o login funciona', async () => {
      const student = {
        ...STUDENT,
        email: 'ascii@gymflow.dev',
        password: 'a'.repeat(PASSWORD_MAX_BYTES),
      };
      await request(app.getHttpServer()).post('/auth/register').send(student).expect(201);

      await expect(login(student.email, student.password)).resolves.toEqual(expect.any(String));
    });

    it('400 com 72 caracteres acentuados (144 bytes)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ ...STUDENT, email: 'acento@gymflow.dev', password: 'é'.repeat(PASSWORD_MAX_BYTES) })
        .expect(400);

      expect(bodyOf(response).error.details).toEqual([
        'A senha deve ter no máximo 72 bytes (acentos e emoji contam como mais de 1)',
      ]);
    });
  });
});

describe('Limite de tentativas em /auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createE2eApp({ authThrottling: true });
  });

  afterAll(async () => {
    await app.close();
  });

  function attemptLogin(): request.Test {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: ADMIN.email, password: 'senha-errada' });
  }

  it('429 no formato padronizado quando estoura o limite de login', async () => {
    for (let attempt = 0; attempt < AUTH_THROTTLE_LIMIT; attempt += 1) {
      await attemptLogin().expect(401);
    }

    const response = await attemptLogin().expect(429);

    expect(response.body).toMatchObject({
      success: false,
      error: { statusCode: 429, message: AUTH_THROTTLE_MESSAGE },
    });
  });

  it('o cadastro tem cota própria e as demais rotas não são limitadas', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Bia', email: 'bia@gymflow.dev', password: 'senha-forte-123' })
      .expect(201);
    for (let attempt = 0; attempt <= AUTH_THROTTLE_LIMIT; attempt += 1) {
      await request(app.getHttpServer()).get('/users/me').expect(401);
    }
  });

  it('429 quando estoura o limite de cadastro', async () => {
    for (let attempt = 1; attempt < AUTH_THROTTLE_LIMIT; attempt += 1) {
      await request(app.getHttpServer()).post('/auth/register').send({}).expect(400);
    }

    await request(app.getHttpServer()).post('/auth/register').send({}).expect(429);
  });
});
