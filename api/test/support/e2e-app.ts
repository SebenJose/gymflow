import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getOptionsToken } from '@nestjs/throttler';
import request, { type Response } from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module.js';
import { SESSION_COOKIE_NAME } from '../../src/common/http/session-cookie.js';
import { UserRole } from '../../src/common/types/user-role.js';
import { isValidCpf } from '../../src/common/validation/cpf.js';
import { AUTH_THROTTLER_OPTIONS } from '../../src/modules/auth/auth-throttle.js';
import { PasswordHasher } from '../../src/modules/auth/password-hasher.js';
import { Unit } from '../../src/modules/units/entities/unit.entity.js';
import { User } from '../../src/modules/users/entities/user.entity.js';
import { assertTestDatabase } from './e2e-database.js';

export type ResponseBody = {
  success: boolean;
  data: Record<string, unknown> & { user?: unknown };
  error: { statusCode: number; message: string; details?: string[] };
};

export type Credentials = { name: string; email: string; password: string };

export const ADMIN: Credentials = {
  name: 'Admin',
  email: 'admin@gymflow.dev',
  password: 'senha-admin-123',
};

// O supertest tipa o corpo como `any`; aqui ele é lido no formato do envelope da API.
export function bodyOf(response: Response): ResponseBody {
  return response.body as ResponseBody;
}

export type E2eAppOptions = {
  /** Liga o limite de tentativas de login/cadastro; desligado, as suítes podem logar à vontade. */
  authThrottling?: boolean;
};

/** Nome da unidade padrão criada pelo `createE2eApp` (como a migration faz em produção). */
export const DEFAULT_UNIT_NAME = 'Unidade Principal';

/**
 * Sobe a app com o banco limpo, a unidade padrão e um admin cadastrado (não há cadastro
 * público de admin).
 */
export async function createE2eApp({ authThrottling = false }: E2eAppOptions = {}): Promise<
  INestApplication<App>
> {
  // Todas as requisições do supertest vêm do mesmo IP; com o limite ligado, as suítes que
  // fazem muitos logins tomariam 429. Só a suíte que testa o limite o mantém ligado.
  const throttlerOptions = authThrottling
    ? AUTH_THROTTLER_OPTIONS
    : { ...AUTH_THROTTLER_OPTIONS, skipIf: (): boolean => true };
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(getOptionsToken())
    .useValue(throttlerOptions)
    .compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>({ logger: false });
  await app.init();

  await truncateAll(app);
  await createDefaultUnit(app);
  await createStaffUser(app, ADMIN, UserRole.Admin);
  return app;
}

/** Esvazia todas as tabelas das entidades; recusa rodar fora de um banco `_test`. */
export async function truncateAll(app: INestApplication<App>): Promise<void> {
  const dataSource = app.get(DataSource);
  assertTestDatabase(await currentDatabaseName(dataSource));
  const tables = dataSource.entityMetadatas.map((entity) => `"${entity.tableName}"`).join(', ');
  await dataSource.query(`TRUNCATE TABLE ${tables} CASCADE`);
}

/** Cria a unidade padrão, que o `truncateAll` apaga; devolve o id. */
export async function createDefaultUnit(app: INestApplication<App>): Promise<string> {
  const unit = await app
    .get(DataSource)
    .getRepository(Unit)
    .save({ name: DEFAULT_UNIT_NAME, isDefault: true });
  return unit.id;
}

/** Id da unidade padrão atual (os specs a usam como unidade das aulas e matrículas). */
export async function defaultUnitId(app: INestApplication<App>): Promise<string> {
  const unit = await app.get(DataSource).getRepository(Unit).findOneByOrFail({ isDefault: true });
  return unit.id;
}

async function currentDatabaseName(dataSource: DataSource): Promise<string> {
  const rows: unknown = await dataSource.query('SELECT current_database() AS name');
  const first: unknown = Array.isArray(rows) ? rows[0] : undefined;
  if (typeof first === 'object' && first !== null && 'name' in first) {
    const { name } = first;
    if (typeof name === 'string') {
      return name;
    }
  }
  throw new Error('Não foi possível identificar o banco conectado');
}

/** Cria instrutor ou admin direto no banco, já que o cadastro público só cria alunos. */
export async function createStaffUser(
  app: INestApplication<App>,
  { name, email, password }: Credentials,
  role: UserRole.Admin | UserRole.Instructor,
): Promise<void> {
  await app
    .get(DataSource)
    .getRepository(User)
    .save({
      name,
      email,
      passwordHash: await app.get(PasswordHasher).hash(password),
      role,
    });
}

/** Define as unidades do instrutor (criar aula exige que ele atue na unidade dela). */
export async function assignInstructorUnits(
  app: INestApplication<App>,
  adminToken: string,
  instructorId: string,
  unitIds: readonly string[],
): Promise<void> {
  await request(app.getHttpServer())
    .put(`/users/${instructorId}/units`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ unitIds })
    .expect(200);
}

export async function login(
  app: INestApplication<App>,
  { email, password }: Pick<Credentials, 'email' | 'password'>,
): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email, password })
    .expect(200);
  return sessionTokenOf(response);
}

/** Linha `Set-Cookie` que grava (ou apaga) o cookie de sessão; erro se a resposta não a tiver. */
export function sessionSetCookieOf(response: Response): string {
  const line = response
    .get('Set-Cookie')
    ?.find((cookie) => cookie.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (line === undefined) {
    throw new Error(`resposta sem o cookie ${SESSION_COOKIE_NAME}`);
  }
  return line;
}

/** JWT gravado no cookie de sessão; as suítes o usam como Bearer ou de volta no cookie. */
export function sessionTokenOf(response: Response): string {
  const [pair = ''] = sessionSetCookieOf(response).split(';');
  const token = pair.slice(`${SESSION_COOKIE_NAME}=`.length);
  if (token === '') {
    throw new Error('cookie de sessão sem token');
  }
  return token;
}

/** Valor do cabeçalho `Cookie` de uma requisição autenticada só pelo cookie de sessão. */
export function sessionCookie(token: string): string {
  return `${SESSION_COOKIE_NAME}=${token}`;
}

export async function registerStudent(
  app: INestApplication<App>,
  student: Credentials,
): Promise<string> {
  await request(app.getHttpServer()).post('/auth/register').send(student).expect(201);
  return login(app, student);
}

/** Cria um plano ativo com nome único (nomes de plano não se repetem) e devolve o id. */
export async function createTestPlan(
  app: INestApplication<App>,
  adminToken: string,
): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/plans')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: `Plano e2e ${randomUUID()}`, monthlyPriceCents: 9990, durationMonths: 3 })
    .expect(201);
  const id = bodyOf(response).data.id;
  if (typeof id !== 'string') {
    throw new Error('plano sem id');
  }
  return id;
}

const CPF_DIGITS = 11;

/** CPF válido e aleatório (o CPF é único por usuário; repetir entre suítes é improvável). */
export function randomCpf(): string {
  for (;;) {
    const candidate = Array.from({ length: CPF_DIGITS }, () => Math.floor(Math.random() * 10)).join(
      '',
    );
    // Cerca de 1 em 100 sequências tem os dígitos verificadores certos.
    if (isValidCpf(candidate)) {
      return candidate;
    }
  }
}

/** Grava um CPF no perfil do aluno (contratar plano exige CPF) e o devolve. */
export async function giveCpf(app: INestApplication<App>, studentToken: string): Promise<string> {
  const cpf = randomCpf();
  await request(app.getHttpServer())
    .patch('/users/me')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({ cpf })
    .expect(200);
  return cpf;
}

/**
 * Grava um CPF e matricula o aluno no plano, na unidade padrão (reservar aula exige matrícula
 * ativa); devolve o id da matrícula.
 */
export async function subscribeStudent(
  app: INestApplication<App>,
  studentToken: string,
  planId: string,
): Promise<string> {
  await giveCpf(app, studentToken);
  const response = await request(app.getHttpServer())
    .post('/subscriptions')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({ planId })
    .expect(201);
  const id = bodyOf(response).data.id;
  if (typeof id !== 'string') {
    throw new Error('matrícula sem id');
  }
  return id;
}
