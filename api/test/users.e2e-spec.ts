import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  login,
  registerStudent,
  type Credentials,
} from './support/e2e-app.js';

const PASSWORD_MAX_BYTES = 72;
const STUDENT: Credentials = { name: 'Ana', email: 'ana@gymflow.dev', password: 'senha-forte-1' };
const NEW_INSTRUCTOR = {
  name: 'Ivo Instrutor',
  email: 'ivo@gymflow.dev',
  password: 'senha-forte-2',
  role: UserRole.Instructor,
};

describe('Gestão de usuários (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let studentToken: string;

  function api(): ReturnType<typeof request> {
    return request(app.getHttpServer());
  }

  function auth(token: string): { Authorization: string } {
    return { Authorization: `Bearer ${token}` };
  }

  async function idOf(email: string): Promise<string> {
    const response = await api().get('/users').set(auth(adminToken)).expect(200);
    const users: unknown = bodyOf(response).data;
    const list: unknown[] = Array.isArray(users) ? users : [];
    for (const user of list) {
      if (typeof user === 'object' && user !== null && 'email' in user && user.email === email) {
        if ('id' in user && typeof user.id === 'string') {
          return user.id;
        }
      }
    }
    throw new Error(`usuário ${email} não encontrado`);
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    studentToken = await registerStudent(app, STUDENT);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /users', () => {
    it('201 cria um instrutor que já consegue logar, sem expor a senha', async () => {
      const response = await api()
        .post('/users')
        .set(auth(adminToken))
        .send(NEW_INSTRUCTOR)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        data: { email: NEW_INSTRUCTOR.email, role: UserRole.Instructor, isActive: true },
      });
      expect(JSON.stringify(response.body)).not.toMatch(/password/i);
      await expect(login(app, NEW_INSTRUCTOR)).resolves.toEqual(expect.any(String));
    });

    it('409 quando o e-mail já está cadastrado (sem diferenciar maiúsculas)', async () => {
      await api()
        .post('/users')
        .set(auth(adminToken))
        .send({ ...NEW_INSTRUCTOR, email: NEW_INSTRUCTOR.email.toUpperCase() })
        .expect(409);
    });

    it('400 com papel inválido e senha acima de 72 bytes', async () => {
      const response = await api()
        .post('/users')
        .set(auth(adminToken))
        .send({
          ...NEW_INSTRUCTOR,
          email: 'novo@gymflow.dev',
          role: 'dono',
          password: 'é'.repeat(PASSWORD_MAX_BYTES),
        })
        .expect(400);

      expect(bodyOf(response).error.details).toEqual(
        expect.arrayContaining([
          'O papel deve ser: student, instructor, admin',
          'A senha deve ter no máximo 72 bytes (acentos e emoji contam como mais de 1)',
        ]),
      );
    });

    it('401 sem token', async () => {
      await api().post('/users').send(NEW_INSTRUCTOR).expect(401);
    });

    it('403 para quem não é admin', async () => {
      await api()
        .post('/users')
        .set(auth(studentToken))
        .send({ ...NEW_INSTRUCTOR, email: 'outro@gymflow.dev' })
        .expect(403);
    });
  });

  describe('PATCH /users/:id', () => {
    it('200 altera o papel', async () => {
      const id = await idOf(NEW_INSTRUCTOR.email);

      const response = await api()
        .patch(`/users/${id}`)
        .set(auth(adminToken))
        .send({ role: UserRole.Admin })
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({ id, role: UserRole.Admin, isActive: true });
    });

    it('o papel novo vale na hora, mesmo com token emitido antes da mudança', async () => {
      const id = await idOf(NEW_INSTRUCTOR.email);
      const token = await login(app, NEW_INSTRUCTOR);
      await api()
        .patch(`/users/${id}`)
        .set(auth(adminToken))
        .send({ role: UserRole.Student })
        .expect(200);

      await api().get('/users').set(auth(token)).expect(403);
    });

    it('403 quando o admin tenta se rebaixar ou se desativar', async () => {
      const id = await idOf(ADMIN.email);

      await api()
        .patch(`/users/${id}`)
        .set(auth(adminToken))
        .send({ role: UserRole.Student })
        .expect(403);
      await api().patch(`/users/${id}`).set(auth(adminToken)).send({ isActive: false }).expect(403);
    });

    it('404 quando o usuário não existe', async () => {
      await api()
        .patch(`/users/${randomUUID()}`)
        .set(auth(adminToken))
        .send({ isActive: false })
        .expect(404);
    });

    it('400 com id inválido ou campo não permitido', async () => {
      const id = await idOf(STUDENT.email);

      await api().patch('/users/abc').set(auth(adminToken)).send({ isActive: false }).expect(400);
      await api()
        .patch(`/users/${id}`)
        .set(auth(adminToken))
        .send({ email: 'x@gymflow.dev' })
        .expect(400);
    });

    it('403 para quem não é admin', async () => {
      const id = await idOf(STUDENT.email);

      await api()
        .patch(`/users/${id}`)
        .set(auth(studentToken))
        .send({ role: UserRole.Admin })
        .expect(403);
    });
  });

  describe('PATCH /users/me', () => {
    const profile: Credentials = {
      name: 'Caio',
      email: 'caio@gymflow.dev',
      password: 'senha-forte-4',
    };
    const NEW_PASSWORD = 'senha-nova-123';
    let profileToken: string;

    beforeAll(async () => {
      profileToken = await registerStudent(app, profile);
    });

    it('200 altera o nome (aparado) sem expor a senha', async () => {
      const response = await api()
        .patch('/users/me')
        .set(auth(profileToken))
        .send({ name: '  Caio Souza ' })
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({
        name: 'Caio Souza',
        email: profile.email,
        role: UserRole.Student,
      });
      expect(JSON.stringify(response.body)).not.toMatch(/password/i);
    });

    it('400 com senha atual incorreta (não 401, que deslogaria o usuário)', async () => {
      const response = await api()
        .patch('/users/me')
        .set(auth(profileToken))
        .send({ currentPassword: 'senha-errada', newPassword: NEW_PASSWORD })
        .expect(400);

      expect(bodyOf(response).error.message).toBe('Senha atual incorreta');
    });

    it('400 com nova senha sem a atual, corpo vazio ou nome só com espaços', async () => {
      await api()
        .patch('/users/me')
        .set(auth(profileToken))
        .send({ newPassword: NEW_PASSWORD })
        .expect(400);
      await api().patch('/users/me').set(auth(profileToken)).send({}).expect(400);
      await api().patch('/users/me').set(auth(profileToken)).send({ name: '   ' }).expect(400);
    });

    it('400 com campo proibido (role)', async () => {
      await api()
        .patch('/users/me')
        .set(auth(profileToken))
        .send({ role: UserRole.Admin })
        .expect(400);
    });

    it('401 sem token', async () => {
      await api().patch('/users/me').send({ name: 'Sem Token' }).expect(401);
    });

    it('200 troca a senha: a nova loga, a antiga não, e o token atual continua válido', async () => {
      await api()
        .patch('/users/me')
        .set(auth(profileToken))
        .send({ currentPassword: profile.password, newPassword: NEW_PASSWORD })
        .expect(200);

      await expect(login(app, { ...profile, password: NEW_PASSWORD })).resolves.toEqual(
        expect.any(String),
      );
      await api()
        .post('/auth/login')
        .send({ email: profile.email, password: profile.password })
        .expect(401);
      await api().get('/users/me').set(auth(profileToken)).expect(200);
    });
  });

  describe('desativação', () => {
    const inactive: Credentials = {
      name: 'Bia',
      email: 'bia@gymflow.dev',
      password: 'senha-forte-3',
    };
    let inactiveToken: string;

    beforeAll(async () => {
      inactiveToken = await registerStudent(app, inactive);
      const id = await idOf(inactive.email);
      const response = await api()
        .patch(`/users/${id}`)
        .set(auth(adminToken))
        .send({ isActive: false })
        .expect(200);
      expect(bodyOf(response).data).toMatchObject({ isActive: false });
    });

    it('401 no login, com mensagem de conta desativada', async () => {
      const response = await api()
        .post('/auth/login')
        .send({ email: inactive.email, password: inactive.password })
        .expect(401);

      expect(bodyOf(response).error.message).toMatch(/Conta desativada/);
    });

    it('401 com o token emitido antes da desativação', async () => {
      await api().get('/users/me').set(auth(inactiveToken)).expect(401);
    });

    it('em rota de login opcional o token antigo vira anônimo: GET /plans responde 200', async () => {
      await api().get('/plans').set(auth(inactiveToken)).expect(200);
    });

    it('GET /users filtra por isActive e inclui o campo na resposta', async () => {
      const inactiveList = await api()
        .get('/users?isActive=false')
        .set(auth(adminToken))
        .expect(200);
      const activeList = await api().get('/users?isActive=true').set(auth(adminToken)).expect(200);

      expect(bodyOf(inactiveList).data).toEqual([
        expect.objectContaining({ email: inactive.email, isActive: false }),
      ]);
      expect(JSON.stringify(bodyOf(activeList).data)).not.toContain(inactive.email);
    });

    it('400 com isActive que não é booleano', async () => {
      await api().get('/users?isActive=talvez').set(auth(adminToken)).expect(400);
    });

    it('reativar devolve o acesso', async () => {
      const id = await idOf(inactive.email);
      await api().patch(`/users/${id}`).set(auth(adminToken)).send({ isActive: true }).expect(200);

      await expect(login(app, inactive)).resolves.toEqual(expect.any(String));
      await api().get('/users/me').set(auth(inactiveToken)).expect(200);
    });
  });
});
