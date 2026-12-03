import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createStaffUser,
  login,
  registerStudent,
  type Credentials,
} from './support/e2e-app.js';

const STUDENT: Credentials = { name: 'Bia', email: 'bia@gymflow.dev', password: 'senha-forte-1' };
const OTHER_STUDENT: Credentials = {
  name: 'Davi',
  email: 'davi@gymflow.dev',
  password: 'senha-forte-2',
};
const INSTRUCTOR: Credentials = {
  name: 'Rui',
  email: 'rui@gymflow.dev',
  password: 'senha-forte-3',
};
// CPFs válidos (dígitos verificadores corretos), gerados só para teste.
const VALID_CPF = '52998224725';
const MASKED_VALID_CPF = '529.982.247-25';
const OTHER_VALID_CPF = '11144477735';
const MISSING_ID = '00000000-0000-4000-8000-000000000000';

describe('Dados pessoais e meta mensal (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let studentToken: string;
  let otherStudentToken: string;
  let instructorToken: string;
  let studentId: string;
  let instructorId: string;

  function api(): ReturnType<typeof request> {
    return request(app.getHttpServer());
  }

  function auth(token: string): { Authorization: string } {
    return { Authorization: `Bearer ${token}` };
  }

  async function myId(token: string): Promise<string> {
    const id = bodyOf(await api().get('/users/me').set(auth(token)).expect(200)).data.id;
    if (typeof id !== 'string') {
      throw new Error('usuário sem id');
    }
    return id;
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    studentToken = await registerStudent(app, STUDENT);
    otherStudentToken = await registerStudent(app, OTHER_STUDENT);
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    studentId = await myId(studentToken);
    instructorId = await myId(instructorToken);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('PATCH /users/me', () => {
    it('200 grava telefone e CPF só com dígitos e o nascimento como data', async () => {
      const response = await api()
        .patch('/users/me')
        .set(auth(studentToken))
        .send({ phone: '(11) 98765-4321', birthDate: '1995-04-12', cpf: MASKED_VALID_CPF })
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({
        phone: '11987654321',
        birthDate: '1995-04-12',
        cpf: VALID_CPF,
      });
      expect(bodyOf(response).data).not.toHaveProperty('passwordHash');
    });

    it('200 apaga telefone e nascimento com null', async () => {
      const response = await api()
        .patch('/users/me')
        .set(auth(studentToken))
        .send({ phone: null, birthDate: null })
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({ phone: null, birthDate: null, cpf: VALID_CPF });
    });

    it('400 com CPF de dígito verificador errado, telefone sem DDD ou data inexistente', async () => {
      for (const body of [
        { cpf: '52998224726' },
        { phone: '987654321' },
        { birthDate: '2001-02-30' },
      ]) {
        await api().patch('/users/me').set(auth(studentToken)).send(body).expect(400);
      }
    });

    it('400 com CPF null: não há como apagar o CPF', async () => {
      await api().patch('/users/me').set(auth(studentToken)).send({ cpf: null }).expect(400);
    });

    it('400 com nascimento no futuro ou idade fora de 10 a 110 anos', async () => {
      for (const birthDate of ['2999-01-01', '1900-01-01']) {
        const response = await api()
          .patch('/users/me')
          .set(auth(studentToken))
          .send({ birthDate })
          .expect(400);
        expect(bodyOf(response).error.message).toBe('Informe uma data de nascimento válida');
      }
    });

    it('409 quando o CPF já pertence a outra conta', async () => {
      const response = await api()
        .patch('/users/me')
        .set(auth(otherStudentToken))
        .send({ cpf: VALID_CPF })
        .expect(409);
      expect(bodyOf(response).error.message).toBe('CPF já cadastrado');
    });
  });

  describe('quem vê CPF e telefone', () => {
    beforeAll(async () => {
      await api()
        .patch('/users/me')
        .set(auth(studentToken))
        .send({ phone: '11987654321', birthDate: '1995-04-12' })
        .expect(200);
    });

    function studentIn(response: request.Response): Record<string, unknown> {
      const list: unknown = bodyOf(response).data;
      const users: unknown[] = Array.isArray(list) ? list : [];
      for (const user of users) {
        if (typeof user === 'object' && user !== null && 'id' in user && user.id === studentId) {
          return { ...user };
        }
      }
      throw new Error('aluno não está na lista');
    }

    it('o instrutor vê nascimento e meta, mas não CPF nem telefone', async () => {
      const student = studentIn(await api().get('/users').set(auth(instructorToken)).expect(200));

      expect(student).toMatchObject({ birthDate: '1995-04-12', monthlyWorkoutGoal: null });
      expect(student).not.toHaveProperty('cpf');
      expect(student).not.toHaveProperty('phone');
    });

    it('o admin vê CPF e telefone', async () => {
      const student = studentIn(await api().get('/users').set(auth(adminToken)).expect(200));

      expect(student).toMatchObject({ cpf: VALID_CPF, phone: '11987654321' });
    });
  });

  describe('POST /users e PATCH /users/:id (admin)', () => {
    it('201 cria usuário com dados pessoais', async () => {
      const response = await api()
        .post('/users')
        .set(auth(adminToken))
        .send({
          name: 'Lia',
          email: 'lia@gymflow.dev',
          password: 'senha-forte-4',
          role: UserRole.Instructor,
          cpf: OTHER_VALID_CPF,
          phone: '1133334444',
        })
        .expect(201);

      expect(bodyOf(response).data).toMatchObject({ cpf: OTHER_VALID_CPF, phone: '1133334444' });
    });

    it('409 ao criar com CPF já cadastrado', async () => {
      await api()
        .post('/users')
        .set(auth(adminToken))
        .send({
          name: 'Leo',
          email: 'leo@gymflow.dev',
          password: 'senha-forte-5',
          role: UserRole.Instructor,
          cpf: VALID_CPF,
        })
        .expect(409);
    });

    it('200 o admin corrige o telefone de um aluno', async () => {
      const response = await api()
        .patch(`/users/${studentId}`)
        .set(auth(adminToken))
        .send({ phone: '11912345678' })
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({ phone: '11912345678' });
    });
  });

  describe('PATCH /users/:id/workout-goal', () => {
    function setGoal(token: string, id: string, monthlyWorkoutGoal: unknown): request.Test {
      return api().patch(`/users/${id}/workout-goal`).set(auth(token)).send({ monthlyWorkoutGoal });
    }

    it('200 o instrutor define a meta, sem receber CPF nem telefone', async () => {
      const response = await setGoal(instructorToken, studentId, 12).expect(200);

      expect(bodyOf(response).data).toMatchObject({ id: studentId, monthlyWorkoutGoal: 12 });
      expect(bodyOf(response).data).not.toHaveProperty('cpf');
    });

    it('a meta aparece para o próprio aluno', async () => {
      const response = await api().get('/users/me').set(auth(studentToken)).expect(200);
      expect(bodyOf(response).data).toMatchObject({ monthlyWorkoutGoal: 12 });
    });

    it('200 o admin remove a meta com null', async () => {
      const response = await setGoal(adminToken, studentId, null).expect(200);
      expect(bodyOf(response).data).toMatchObject({ monthlyWorkoutGoal: null });
    });

    it('400 com meta fora de 1 a 31, fracionária ou ausente', async () => {
      for (const goal of [0, 32, 2.5, '10', undefined]) {
        await setGoal(instructorToken, studentId, goal).expect(400);
      }
    });

    it('400 quando o usuário não é aluno', async () => {
      await setGoal(adminToken, instructorId, 10).expect(400);
    });

    it('404 quando o usuário não existe', async () => {
      await setGoal(adminToken, MISSING_ID, 10).expect(404);
    });

    it('403 para aluno, mesmo na própria meta', async () => {
      await setGoal(studentToken, studentId, 10).expect(403);
    });

    it('401 sem token', async () => {
      await api()
        .patch(`/users/${studentId}/workout-goal`)
        .send({ monthlyWorkoutGoal: 10 })
        .expect(401);
    });
  });
});
