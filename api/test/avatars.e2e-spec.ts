import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import { AVATAR_MAX_BYTES } from '../src/modules/users/avatar-image.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createStaffUser,
  login,
  registerStudent,
} from './support/e2e-app.js';

const PASSWORD = 'senha-forte-123';
const INSTRUCTOR = { name: 'Iara', email: 'iara@gymflow.dev', password: PASSWORD };
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01, 0x02]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x01, 0x02]);
const AVATAR_URL = /^\/users\/[0-9a-f-]{36}\/avatar\?v=\d+$/;

function errorMessageOf(response: request.Response): string {
  return JSON.stringify(response.body);
}

describe('Foto de perfil (e2e)', () => {
  let app: INestApplication<App>;
  let studentToken: string;
  let instructorToken: string;
  let adminToken: string;
  let studentId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (token: string): [string, string] => ['Authorization', `Bearer ${token}`];
  const upload = (token: string, content: Buffer, field = 'file'): request.Test =>
    http()
      .put('/users/me/avatar')
      .set(...auth(token))
      .attach(field, content, 'foto.bin');

  async function avatarUrlOf(token: string): Promise<unknown> {
    const me = await http()
      .get('/users/me')
      .set(...auth(token))
      .expect(200);
    return bodyOf(me).data.avatarUrl;
  }

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    studentToken = await registerStudent(app, {
      name: 'Helo',
      email: 'helo@gymflow.dev',
      password: PASSWORD,
    });
    const me = await http()
      .get('/users/me')
      .set(...auth(studentToken));
    const { id } = bodyOf(me).data;
    if (typeof id !== 'string') throw new Error('resposta sem id');
    studentId = id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('sem foto, avatarUrl é null', async () => {
    expect(await avatarUrlOf(studentToken)).toBeNull();
  });

  it('envia a foto e qualquer usuário logado a vê, com o tipo certo e cache curto', async () => {
    const response = await upload(studentToken, PNG).expect(200);
    const { avatarUrl } = bodyOf(response).data;
    expect(avatarUrl).toMatch(AVATAR_URL);
    expect(await avatarUrlOf(studentToken)).toBe(avatarUrl);

    const image = await http()
      .get(`/users/${studentId}/avatar`)
      .set(...auth(instructorToken))
      .expect(200);
    expect(image.headers['content-type']).toBe('image/png');
    expect(image.headers['cache-control']).toBe('private, max-age=300');
    // Para image/*, o supertest entrega o corpo como Buffer.
    expect(Buffer.compare(Buffer.from(image.body as Uint8Array), PNG)).toBe(0);
  });

  it('trocar a foto muda a versão da URL e o tipo', async () => {
    const before = await avatarUrlOf(studentToken);
    const response = await upload(studentToken, JPEG).expect(200);
    expect(bodyOf(response).data.avatarUrl).not.toBe(before);

    const image = await http()
      .get(`/users/${studentId}/avatar`)
      .set(...auth(studentToken))
      .expect(200);
    expect(image.headers['content-type']).toBe('image/jpeg');
  });

  it('415 para formato fora de JPG, PNG e WebP, mesmo com nome de imagem', async () => {
    const response = await http()
      .put('/users/me/avatar')
      .set(...auth(studentToken))
      .attach('file', Buffer.from('GIF89a'), { filename: 'foto.png', contentType: 'image/png' })
      .expect(415);
    expect(errorMessageOf(response)).toContain('Formato não suportado. Use JPG, PNG ou WebP');
  });

  it('413 acima de 2 MB', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(AVATAR_MAX_BYTES)]);
    const response = await upload(studentToken, big).expect(413);
    expect(errorMessageOf(response)).toContain('A imagem deve ter no máximo 2 MB');
  });

  it('400 sem arquivo ou com o arquivo em outro campo', async () => {
    const empty = await http()
      .put('/users/me/avatar')
      .set(...auth(studentToken))
      .expect(400);
    expect(errorMessageOf(empty)).toContain('Envie uma imagem no campo file');
    const wrongField = await upload(studentToken, PNG, 'foto').expect(400);
    expect(errorMessageOf(wrongField)).toContain('Envie uma imagem no campo file');
  });

  it('401 sem token e 400 com id inválido', async () => {
    await http().get(`/users/${studentId}/avatar`).expect(401);
    await http()
      .get('/users/nao-e-uuid/avatar')
      .set(...auth(studentToken))
      .expect(400);
  });

  it('o próprio usuário remove a foto; depois, 404', async () => {
    await http()
      .delete('/users/me/avatar')
      .set(...auth(studentToken))
      .expect(204);
    expect(await avatarUrlOf(studentToken)).toBeNull();

    const again = await http()
      .delete('/users/me/avatar')
      .set(...auth(studentToken))
      .expect(404);
    expect(errorMessageOf(again)).toContain('Você não tem foto de perfil');
    const image = await http()
      .get(`/users/${studentId}/avatar`)
      .set(...auth(studentToken))
      .expect(404);
    expect(errorMessageOf(image)).toContain('Foto não encontrada');
  });

  it('só o admin remove a foto de outra pessoa', async () => {
    await upload(studentToken, PNG).expect(200);
    await http()
      .delete(`/users/${studentId}/avatar`)
      .set(...auth(instructorToken))
      .expect(403);
    await http()
      .delete(`/users/${studentId}/avatar`)
      .set(...auth(adminToken))
      .expect(204);
    await http()
      .delete(`/users/${studentId}/avatar`)
      .set(...auth(adminToken))
      .expect(404);
    expect(await avatarUrlOf(studentToken)).toBeNull();
  });
});
