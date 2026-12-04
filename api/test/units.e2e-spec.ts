import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { UserRole } from '../src/common/types/user-role.js';
import { User } from '../src/modules/users/entities/user.entity.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createStaffUser,
  type Credentials,
  DEFAULT_UNIT_NAME,
  defaultUnitId,
  login,
  registerStudent,
} from './support/e2e-app.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';
const INSTRUCTOR: Credentials = {
  name: 'Carla Instrutora',
  email: 'carla@gymflow.dev',
  password: 'senha-forte-123',
};
const STUDENT: Credentials = {
  name: 'Bruno Aluno',
  email: 'bruno@gymflow.dev',
  password: 'senha-forte-123',
};

type UnitBody = { id: string; name: string; address: string | null; isDefault: boolean };

describe('Unidades (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let instructorToken: string;
  let studentToken: string;
  let mainId: string;
  let downtownId: string;
  let closedId: string;
  let instructorId: string;
  let studentId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (token: string): [string, string] => ['Authorization', `Bearer ${token}`];
  // O supertest tipa o corpo como `any`; aqui ele é lido no formato da resposta de unidades.
  const unitsOf = (response: request.Response): UnitBody[] =>
    bodyOf(response).data as unknown as UnitBody[];
  const userIdOf = async (email: string): Promise<string> =>
    (await app.get(DataSource).getRepository(User).findOneByOrFail({ email })).id;

  async function createUnit(name: string, address?: string): Promise<string> {
    const response = await http()
      .post('/units')
      .set(...auth(adminToken))
      .send({ name, address })
      .expect(201);
    const id = bodyOf(response).data.id;
    if (typeof id !== 'string') {
      throw new Error('unidade sem id');
    }
    return id;
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    studentToken = await registerStudent(app, STUDENT);
    instructorId = await userIdOf(INSTRUCTOR.email);
    studentId = await userIdOf(STUDENT.email);
    mainId = await defaultUnitId(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /units', () => {
    it('201 admin cria uma unidade', async () => {
      const response = await http()
        .post('/units')
        .set(...auth(adminToken))
        .send({ name: 'Unidade Centro', address: 'Av. Central, 1500' })
        .expect(201);

      expect(bodyOf(response).data).toMatchObject({
        name: 'Unidade Centro',
        address: 'Av. Central, 1500',
        isActive: true,
        isDefault: false,
      });
      const id = bodyOf(response).data.id;
      if (typeof id !== 'string') {
        throw new Error('unidade sem id');
      }
      downtownId = id;
      closedId = await createUnit('Unidade Fechada');
    });

    it('409 com nome repetido', async () => {
      const response = await http()
        .post('/units')
        .set(...auth(adminToken))
        .send({ name: DEFAULT_UNIT_NAME })
        .expect(409);
      expect(bodyOf(response).error.message).toBe('Já existe uma unidade com esse nome');
    });

    it('400 com nome vazio ou longo demais', async () => {
      await http()
        .post('/units')
        .set(...auth(adminToken))
        .send({ name: '' })
        .expect(400);
      await http()
        .post('/units')
        .set(...auth(adminToken))
        .send({ name: 'x'.repeat(81) })
        .expect(400);
    });

    it('403 aluno não cria unidade', async () => {
      await http()
        .post('/units')
        .set(...auth(studentToken))
        .send({ name: 'Outra' })
        .expect(403);
    });

    it('401 sem token', async () => {
      await http().post('/units').send({ name: 'Outra' }).expect(401);
    });
  });

  describe('PATCH /units/:id', () => {
    it('200 admin desativa uma unidade', async () => {
      const response = await http()
        .patch(`/units/${closedId}`)
        .set(...auth(adminToken))
        .send({ isActive: false })
        .expect(200);
      expect(bodyOf(response).data).toMatchObject({ isActive: false });
    });

    it('409 ao desativar a padrão', async () => {
      const response = await http()
        .patch(`/units/${mainId}`)
        .set(...auth(adminToken))
        .send({ isActive: false })
        .expect(409);
      expect(bodyOf(response).error.message).toBe('A unidade padrão não pode ser desativada');
    });

    it('200 troca a padrão e desmarca a anterior', async () => {
      await http()
        .patch(`/units/${downtownId}`)
        .set(...auth(adminToken))
        .send({ isDefault: true })
        .expect(200);
      expect(await defaultUnitId(app)).toBe(downtownId);

      await http()
        .patch(`/units/${mainId}`)
        .set(...auth(adminToken))
        .send({ isDefault: true, address: 'Rua Principal, 10' })
        .expect(200);
      expect(await defaultUnitId(app)).toBe(mainId);
    });

    it('400 com isDefault false', async () => {
      await http()
        .patch(`/units/${downtownId}`)
        .set(...auth(adminToken))
        .send({ isDefault: false })
        .expect(400);
    });

    it('404 unidade inexistente', async () => {
      await http()
        .patch(`/units/${MISSING_ID}`)
        .set(...auth(adminToken))
        .send({ name: 'Nova' })
        .expect(404);
    });

    it('403 aluno não altera unidade', async () => {
      await http()
        .patch(`/units/${downtownId}`)
        .set(...auth(studentToken))
        .send({ name: 'Nova' })
        .expect(403);
    });
  });

  describe('GET /units', () => {
    it('200 anônimo vê só as ativas, a padrão primeiro', async () => {
      const response = await http().get('/units').expect(200);
      expect(unitsOf(response).map(({ id }) => id)).toEqual([mainId, downtownId]);
    });

    it('200 admin inclui as desativadas', async () => {
      const response = await http()
        .get('/units?includeInactive=true')
        .set(...auth(adminToken))
        .expect(200);
      expect(unitsOf(response)).toHaveLength(3);
    });

    it('403 aluno pedindo as desativadas', async () => {
      await http()
        .get('/units?includeInactive=true')
        .set(...auth(studentToken))
        .expect(403);
    });
  });

  describe('GET /units/:id', () => {
    it('200 anônimo vê unidade ativa', async () => {
      const response = await http().get(`/units/${mainId}`).expect(200);
      expect(bodyOf(response).data).toMatchObject({
        isDefault: true,
        address: 'Rua Principal, 10',
      });
    });

    it('404 para unidade desativada, exceto para o admin', async () => {
      const response = await http().get(`/units/${closedId}`).expect(404);
      expect(bodyOf(response).error.message).toBe('Unidade não encontrada');
      await http()
        .get(`/units/${closedId}`)
        .set(...auth(adminToken))
        .expect(200);
    });
  });

  describe('unidades do instrutor', () => {
    it('200 admin atribui unidades ao instrutor', async () => {
      const response = await http()
        .put(`/users/${instructorId}/units`)
        .set(...auth(adminToken))
        .send({ unitIds: [downtownId, mainId] })
        .expect(200);
      expect(
        unitsOf(response)
          .map(({ id }) => id)
          .sort(),
      ).toEqual([downtownId, mainId].sort());
    });

    it('400 quando o usuário não é instrutor', async () => {
      const response = await http()
        .put(`/users/${studentId}/units`)
        .set(...auth(adminToken))
        .send({ unitIds: [mainId] })
        .expect(400);
      expect(bodyOf(response).error.message).toBe('Unidades só podem ser atribuídas a instrutores');
    });

    it('400 com unidade inativa ou lista repetida', async () => {
      const response = await http()
        .put(`/users/${instructorId}/units`)
        .set(...auth(adminToken))
        .send({ unitIds: [closedId] })
        .expect(400);
      expect(bodyOf(response).error.message).toBe('Unidade inativa');
      await http()
        .put(`/users/${instructorId}/units`)
        .set(...auth(adminToken))
        .send({ unitIds: [mainId, mainId] })
        .expect(400);
    });

    it('404 usuário ou unidade inexistente', async () => {
      await http()
        .put(`/users/${MISSING_ID}/units`)
        .set(...auth(adminToken))
        .send({ unitIds: [mainId] })
        .expect(404);
      await http()
        .put(`/users/${instructorId}/units`)
        .set(...auth(adminToken))
        .send({ unitIds: [MISSING_ID] })
        .expect(404);
      await http()
        .get(`/users/${MISSING_ID}/units`)
        .set(...auth(adminToken))
        .expect(404);
    });

    it('200 admin consulta as unidades do instrutor', async () => {
      const response = await http()
        .get(`/users/${instructorId}/units`)
        .set(...auth(adminToken))
        .expect(200);
      expect(unitsOf(response)).toHaveLength(2);
    });

    it('200 instrutor consulta as próprias unidades', async () => {
      const response = await http()
        .get('/users/me/units')
        .set(...auth(instructorToken))
        .expect(200);
      expect(unitsOf(response)).toHaveLength(2);
    });

    it('200 equipe lista os instrutores ativos da unidade', async () => {
      for (const token of [adminToken, instructorToken]) {
        const response = await http()
          .get(`/units/${downtownId}/instructors`)
          .set(...auth(token))
          .expect(200);
        expect(bodyOf(response).data).toEqual([{ id: instructorId, name: INSTRUCTOR.name }]);
      }
      // Unidade desativada também responde, para quem é da equipe: ainda há aulas antigas nela.
      for (const token of [adminToken, instructorToken]) {
        const empty = await http()
          .get(`/units/${closedId}/instructors`)
          .set(...auth(token))
          .expect(200);
        expect(bodyOf(empty).data).toEqual([]);
      }
    });

    it('400 id inválido, 403 aluno, 404 unidade inexistente e 401 sem token nos instrutores da unidade', async () => {
      await http()
        .get(`/units/${downtownId}/instructors`)
        .set(...auth(studentToken))
        .expect(403);
      await http()
        .get(`/units/${MISSING_ID}/instructors`)
        .set(...auth(adminToken))
        .expect(404);
      await http()
        .get('/units/nao-e-uuid/instructors')
        .set(...auth(adminToken))
        .expect(400);
      await http().get(`/units/${downtownId}/instructors`).expect(401);
    });

    it('403 aluno não acessa unidades de instrutor', async () => {
      await http()
        .get('/users/me/units')
        .set(...auth(studentToken))
        .expect(403);
      await http()
        .put(`/users/${instructorId}/units`)
        .set(...auth(studentToken))
        .send({ unitIds: [] })
        .expect(403);
    });

    it('401 sem token', async () => {
      await http().get('/users/me/units').expect(401);
    });
  });

  describe('DELETE /units/:id', () => {
    it('409 ao remover a padrão', async () => {
      await http()
        .delete(`/units/${mainId}`)
        .set(...auth(adminToken))
        .expect(409);
    });

    it('403 aluno não remove unidade', async () => {
      await http()
        .delete(`/units/${closedId}`)
        .set(...auth(studentToken))
        .expect(403);
    });

    it('204 admin remove unidade e o vínculo com o instrutor sai junto', async () => {
      await http()
        .delete(`/units/${downtownId}`)
        .set(...auth(adminToken))
        .expect(204);
      const response = await http()
        .get(`/users/${instructorId}/units`)
        .set(...auth(adminToken))
        .expect(200);
      expect(unitsOf(response).map(({ id }) => id)).toEqual([mainId]);
    });

    it('404 unidade inexistente', async () => {
      await http()
        .delete(`/units/${MISSING_ID}`)
        .set(...auth(adminToken))
        .expect(404);
    });
  });
});
