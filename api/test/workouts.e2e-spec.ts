import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import {
  WORKOUT_MAX_EXERCISES,
  WORKOUT_MAX_PER_STUDENT,
} from '../src/modules/workouts/dto/workout-constraints.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  createStaffUser,
  login,
  registerStudent,
} from './support/e2e-app.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';
const INSTRUCTOR = { name: 'Ivo Instrutor', email: 'ivo@gymflow.dev', password: 'senha-forte-123' };

type ExerciseBody = { id: string; name: string; position: number };

describe('Fichas de treino (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let instructorToken: string;
  let fabiToken: string;
  let gabiToken: string;
  let fabiId: string;
  let instructorId: string;
  let workoutId: string;
  let firstExerciseId: string;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());
  const auth = (token: string): [string, string] => ['Authorization', `Bearer ${token}`];

  function stringField(value: unknown, name: string): string {
    if (typeof value !== 'string') {
      throw new Error(`resposta sem ${name}`);
    }
    return value;
  }

  async function idOf(token: string): Promise<string> {
    const response = await http()
      .get('/users/me')
      .set(...auth(token))
      .expect(200);
    return stringField(bodyOf(response).data.id, 'id do usuário');
  }

  const workoutBody = (): Record<string, unknown> => ({
    studentId: fabiId,
    name: 'Treino A — Pernas',
    notes: 'Aquecer 10 minutos antes',
    exercises: [
      { name: 'Agachamento livre', sets: 4, reps: 10, loadKg: 40.5, restSeconds: 90 },
      { name: 'Leg press', sets: 3, reps: 12 },
    ],
  });

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
    await createStaffUser(app, INSTRUCTOR, UserRole.Instructor);
    instructorToken = await login(app, INSTRUCTOR);
    instructorId = await idOf(instructorToken);
    const password = 'senha-forte-123';
    fabiToken = await registerStudent(app, { name: 'Fabi', email: 'fabi@gymflow.dev', password });
    gabiToken = await registerStudent(app, { name: 'Gabi', email: 'gabi@gymflow.dev', password });
    fabiId = await idOf(fabiToken);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /workouts', () => {
    it('201 instrutor cria a ficha com os exercícios em ordem', async () => {
      const response = await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send(workoutBody())
        .expect(201);

      const data = bodyOf(response).data;
      expect(data).toMatchObject({
        name: 'Treino A — Pernas',
        student: { id: fabiId, name: 'Fabi' },
        instructor: { id: instructorId, name: INSTRUCTOR.name },
      });
      // Os dados do teste vêm da resposta da API.
      const exercises = data.exercises as ExerciseBody[];
      expect(exercises.map((exercise) => [exercise.position, exercise.name])).toEqual([
        [0, 'Agachamento livre'],
        [1, 'Leg press'],
      ]);
      expect(exercises[1]).toMatchObject({ loadKg: null, restSeconds: null });
      workoutId = stringField(data.id, 'id da ficha');
      firstExerciseId = stringField(exercises[0]?.id, 'id do exercício');
    });

    it('400 quando o usuário informado não é aluno', async () => {
      await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send({ ...workoutBody(), studentId: instructorId })
        .expect(400);
    });

    it('400 com exercício inválido', async () => {
      await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send({ ...workoutBody(), exercises: [{ name: 'Supino', sets: 0, reps: 10 }] })
        .expect(400);
    });

    it('400 sem exercícios', async () => {
      const response = await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send({ ...workoutBody(), exercises: [] })
        .expect(400);

      expect(bodyOf(response).error.details).toContain('A ficha deve ter pelo menos 1 exercício');
    });

    it('404 para aluno inexistente', async () => {
      await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send({ ...workoutBody(), studentId: MISSING_ID })
        .expect(404);
    });

    it('403 para aluno', async () => {
      await http()
        .post('/workouts')
        .set(...auth(fabiToken))
        .send(workoutBody())
        .expect(403);
    });

    it('401 sem token', async () => {
      await http().post('/workouts').send(workoutBody()).expect(401);
    });
  });

  describe('consultas', () => {
    it('GET /workouts/me 200 aluno vê as próprias fichas', async () => {
      const response = await http()
        .get('/workouts/me')
        .set(...auth(fabiToken))
        .expect(200);

      expect(bodyOf(response).data).toEqual([expect.objectContaining({ id: workoutId })]);
    });

    it('GET /workouts/me 200 vazio para aluno sem ficha', async () => {
      const response = await http()
        .get('/workouts/me')
        .set(...auth(gabiToken))
        .expect(200);

      expect(bodyOf(response).data).toEqual([]);
    });

    it('GET /workouts/:id 404 para ficha de outro aluno', async () => {
      await http()
        .get(`/workouts/${workoutId}`)
        .set(...auth(gabiToken))
        .expect(404);
    });

    it('GET /workouts?studentId= 200 instrutor filtra por aluno', async () => {
      const response = await http()
        .get(`/workouts?studentId=${fabiId}`)
        .set(...auth(instructorToken))
        .expect(200);

      expect(bodyOf(response).data).toHaveLength(1);
    });

    it('GET /workouts 403 para aluno', async () => {
      await http()
        .get('/workouts')
        .set(...auth(fabiToken))
        .expect(403);
    });

    it('GET /users 200 instrutor lista só alunos', async () => {
      const response = await http()
        .get('/users')
        .set(...auth(instructorToken))
        .expect(200);

      const roles = (bodyOf(response).data as unknown as { role: string }[]).map((u) => u.role);
      expect(new Set(roles)).toEqual(new Set([UserRole.Student]));
    });

    it('GET /users?role=admin 403 para instrutor', async () => {
      await http()
        .get('/users?role=admin')
        .set(...auth(instructorToken))
        .expect(403);
    });
  });

  describe('edição', () => {
    it('PATCH /workouts/:id 200 renomeia a ficha', async () => {
      const response = await http()
        .patch(`/workouts/${workoutId}`)
        .set(...auth(instructorToken))
        .send({ name: 'Treino A — Inferiores' })
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({ name: 'Treino A — Inferiores' });
    });

    it('POST /workouts/:id/exercises 201 adiciona ao fim da ficha', async () => {
      const response = await http()
        .post(`/workouts/${workoutId}/exercises`)
        .set(...auth(adminToken))
        .send({ name: 'Cadeira extensora', sets: 3, reps: 15 })
        .expect(201);

      expect(bodyOf(response).data).toMatchObject({ name: 'Cadeira extensora', position: 2 });
    });

    it('PATCH /workouts/:id/exercises/:exerciseId 200 atualiza a carga', async () => {
      const response = await http()
        .patch(`/workouts/${workoutId}/exercises/${firstExerciseId}`)
        .set(...auth(instructorToken))
        .send({ loadKg: 45 })
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({ name: 'Agachamento livre', loadKg: 45 });
    });

    it('PATCH exercício 404 quando não pertence à ficha', async () => {
      await http()
        .patch(`/workouts/${workoutId}/exercises/${MISSING_ID}`)
        .set(...auth(instructorToken))
        .send({ reps: 8 })
        .expect(404);
    });

    it('PATCH exercício 403 para aluno', async () => {
      await http()
        .patch(`/workouts/${workoutId}/exercises/${firstExerciseId}`)
        .set(...auth(fabiToken))
        .send({ reps: 1 })
        .expect(403);
    });

    it('DELETE /workouts/:id/exercises/:exerciseId 204 remove o exercício', async () => {
      await http()
        .delete(`/workouts/${workoutId}/exercises/${firstExerciseId}`)
        .set(...auth(instructorToken))
        .expect(204);

      const response = await http()
        .get(`/workouts/${workoutId}`)
        .set(...auth(fabiToken));
      const names = (bodyOf(response).data.exercises as ExerciseBody[]).map((e) => e.name);
      expect(names).toEqual(['Leg press', 'Cadeira extensora']);
    });
  });

  describe('foco, objetivo e frequência', () => {
    const details = { focus: 'Pernas e glúteos', goal: 'hypertrophy', weeklyFrequency: 2 };

    it('POST /workouts 201 grava os detalhes da ficha', async () => {
      const response = await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send({ ...workoutBody(), ...details })
        .expect(201);

      const data = bodyOf(response).data;
      expect(data).toMatchObject(details);
      await http()
        .delete(`/workouts/${stringField(data.id, 'id da ficha')}`)
        .set(...auth(instructorToken))
        .expect(204);
    });

    it('PATCH /workouts/:id 200 define os detalhes e null limpa um deles', async () => {
      await http()
        .patch(`/workouts/${workoutId}`)
        .set(...auth(instructorToken))
        .send(details)
        .expect(200);

      const response = await http()
        .patch(`/workouts/${workoutId}`)
        .set(...auth(instructorToken))
        .send({ goal: null })
        .expect(200);

      expect(bodyOf(response).data).toMatchObject({ ...details, goal: null });
    });

    it.each([
      ['objetivo fora da lista', { goal: 'flexibilidade' }],
      ['frequência acima de 7', { weeklyFrequency: 8 }],
      ['frequência fracionada', { weeklyFrequency: 1.5 }],
      ['foco vazio', { focus: '' }],
    ])('PATCH /workouts/:id 400 com %s', async (_case, body) => {
      await http()
        .patch(`/workouts/${workoutId}`)
        .set(...auth(instructorToken))
        .send(body)
        .expect(400);
    });
  });

  describe('PUT /workouts/:id/exercises/order', () => {
    async function exerciseIds(): Promise<string[]> {
      const response = await http()
        .get(`/workouts/${workoutId}`)
        .set(...auth(fabiToken))
        .expect(200);
      return (bodyOf(response).data.exercises as ExerciseBody[]).map((exercise) => exercise.id);
    }

    it('200 grava a nova ordem dos exercícios', async () => {
      const reversed = (await exerciseIds()).reverse();

      const response = await http()
        .put(`/workouts/${workoutId}/exercises/order`)
        .set(...auth(instructorToken))
        .send({ exerciseIds: reversed })
        .expect(200);

      const exercises = bodyOf(response).data.exercises as ExerciseBody[];
      expect(exercises.map((exercise) => [exercise.position, exercise.id])).toEqual(
        reversed.map((id, position) => [position, id]),
      );
      expect(await exerciseIds()).toEqual(reversed);
    });

    it('400 quando a ordem não tem exatamente os exercícios da ficha', async () => {
      const [first] = await exerciseIds();

      const response = await http()
        .put(`/workouts/${workoutId}/exercises/order`)
        .set(...auth(instructorToken))
        .send({ exerciseIds: [first] })
        .expect(400);

      expect(bodyOf(response).error.message).toBe(
        'A nova ordem deve conter exatamente os exercícios da ficha',
      );
    });

    it('400 com exercício repetido ou id inválido', async () => {
      const [first] = await exerciseIds();
      for (const ids of [[first, first], ['abc']]) {
        await http()
          .put(`/workouts/${workoutId}/exercises/order`)
          .set(...auth(instructorToken))
          .send({ exerciseIds: ids })
          .expect(400);
      }
    });

    it('404 para ficha inexistente, 403 para aluno e 401 sem token', async () => {
      const body = { exerciseIds: await exerciseIds() };
      await http()
        .put(`/workouts/${MISSING_ID}/exercises/order`)
        .set(...auth(instructorToken))
        .send({ exerciseIds: [MISSING_ID] })
        .expect(404);
      await http()
        .put(`/workouts/${workoutId}/exercises/order`)
        .set(...auth(fabiToken))
        .send(body)
        .expect(403);
      await http().put(`/workouts/${workoutId}/exercises/order`).send(body).expect(401);
    });
  });

  describe('PUT /workouts/order', () => {
    type WorkoutListItem = { id: string; updatedAt: string };

    async function fabiWorkouts(): Promise<WorkoutListItem[]> {
      const response = await http()
        .get(`/workouts?studentId=${fabiId}`)
        .set(...auth(instructorToken))
        .expect(200);
      // A lista vem da resposta da API.
      return bodyOf(response).data as unknown as WorkoutListItem[];
    }

    it('ficha nova entra no fim da lista do aluno', async () => {
      const before = await fabiWorkouts();
      const created = await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send({ ...workoutBody(), name: 'Treino Z — Cardio' })
        .expect(201);

      const after = await fabiWorkouts();
      expect(after.map((workout) => workout.id)).toEqual([
        ...before.map((workout) => workout.id),
        stringField(bodyOf(created).data.id, 'id da ficha'),
      ]);
    });

    it('200 grava a nova ordem sem mudar a data de atualização das fichas', async () => {
      const before = await fabiWorkouts();
      const reversed = before.map((workout) => workout.id).reverse();

      const response = await http()
        .put('/workouts/order')
        .set(...auth(instructorToken))
        .send({ studentId: fabiId, workoutIds: reversed })
        .expect(200);

      // A lista vem da resposta da API.
      const returned = bodyOf(response).data as unknown as WorkoutListItem[];
      expect(returned.map((workout) => workout.id)).toEqual(reversed);
      const after = await fabiWorkouts();
      expect(after.map((workout) => workout.id)).toEqual(reversed);
      expect(Object.fromEntries(after.map((workout) => [workout.id, workout.updatedAt]))).toEqual(
        Object.fromEntries(before.map((workout) => [workout.id, workout.updatedAt])),
      );
    });

    it('409 quando a ordem não tem exatamente as fichas do aluno', async () => {
      const [first] = await fabiWorkouts();

      const response = await http()
        .put('/workouts/order')
        .set(...auth(instructorToken))
        .send({ studentId: fabiId, workoutIds: [first?.id] })
        .expect(409);

      expect(bodyOf(response).error.message).toBe(
        'A nova ordem deve conter exatamente as fichas do aluno',
      );
    });

    it('400 com ficha repetida, id inválido ou sem aluno', async () => {
      const [first] = await fabiWorkouts();
      for (const body of [
        { studentId: fabiId, workoutIds: [first?.id, first?.id] },
        { studentId: fabiId, workoutIds: ['abc'] },
        { workoutIds: [first?.id] },
      ]) {
        await http()
          .put('/workouts/order')
          .set(...auth(instructorToken))
          .send(body)
          .expect(400);
      }
    });

    it('404 quando o id não é de um aluno', async () => {
      const [first] = await fabiWorkouts();
      for (const studentId of [MISSING_ID, instructorId]) {
        await http()
          .put('/workouts/order')
          .set(...auth(instructorToken))
          .send({ studentId, workoutIds: [first?.id] })
          .expect(404);
      }
    });

    it('403 para aluno e 401 sem token', async () => {
      const body = { studentId: fabiId, workoutIds: (await fabiWorkouts()).map((w) => w.id) };
      await http()
        .put('/workouts/order')
        .set(...auth(fabiToken))
        .send(body)
        .expect(403);
      await http().put('/workouts/order').send(body).expect(401);
    });
  });

  describe('limite de exercícios', () => {
    it('POST /workouts/:id/exercises 409 quando a ficha já tem o máximo', async () => {
      const exercises = Array.from({ length: WORKOUT_MAX_EXERCISES }, (_, index) => ({
        name: `Exercício ${index + 1}`,
        sets: 3,
        reps: 10,
      }));
      const created = await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send({ studentId: fabiId, name: 'Treino cheio', exercises })
        .expect(201);
      const fullWorkoutId = stringField(bodyOf(created).data.id, 'id da ficha');

      const response = await http()
        .post(`/workouts/${fullWorkoutId}/exercises`)
        .set(...auth(instructorToken))
        .send({ name: 'Mais um', sets: 3, reps: 10 })
        .expect(409);

      expect(bodyOf(response).error.message).toBe(
        `A ficha já tem o máximo de ${WORKOUT_MAX_EXERCISES} exercícios`,
      );
      await http()
        .delete(`/workouts/${fullWorkoutId}`)
        .set(...auth(instructorToken))
        .expect(204);
    });
  });

  describe('limite de fichas por aluno', () => {
    it('POST /workouts 409 quando o aluno já tem o máximo', async () => {
      const token = await registerStudent(app, {
        name: 'Lia',
        email: 'lia@gymflow.dev',
        password: 'senha-forte-123',
      });
      const studentId = await idOf(token);
      const body = { ...workoutBody(), studentId };
      for (let created = 0; created < WORKOUT_MAX_PER_STUDENT; created++) {
        await http()
          .post('/workouts')
          .set(...auth(instructorToken))
          .send(body)
          .expect(201);
      }

      const response = await http()
        .post('/workouts')
        .set(...auth(instructorToken))
        .send(body)
        .expect(409);

      expect(bodyOf(response).error.message).toBe(
        `O aluno já tem o máximo de ${WORKOUT_MAX_PER_STUDENT} fichas`,
      );
    });
  });

  describe('DELETE /workouts/:id', () => {
    it('403 para aluno', async () => {
      await http()
        .delete(`/workouts/${workoutId}`)
        .set(...auth(fabiToken))
        .expect(403);
    });

    it('204 instrutor remove a ficha', async () => {
      await http()
        .delete(`/workouts/${workoutId}`)
        .set(...auth(instructorToken))
        .expect(204);
    });

    it('404 depois de removida', async () => {
      await http()
        .get(`/workouts/${workoutId}`)
        .set(...auth(instructorToken))
        .expect(404);
    });

    it('remover do meio mantém a ordem e a próxima ficha entra no fim', async () => {
      const gabiId = await idOf(gabiToken);
      const create = async (name: string): Promise<string> => {
        const response = await http()
          .post('/workouts')
          .set(...auth(instructorToken))
          .send({ ...workoutBody(), studentId: gabiId, name })
          .expect(201);
        return stringField(bodyOf(response).data.id, 'id da ficha');
      };
      const [a, b, c] = [await create('Treino A'), await create('Treino B'), await create('C')];
      await http()
        .delete(`/workouts/${b}`)
        .set(...auth(instructorToken))
        .expect(204);
      const d = await create('Treino D');

      const response = await http()
        .get(`/workouts?studentId=${gabiId}`)
        .set(...auth(instructorToken))
        .expect(200);
      // A lista vem da resposta da API.
      const ids = (bodyOf(response).data as unknown as { id: string }[]).map((w) => w.id);
      expect(ids).toEqual([a, c, d]);
    });
  });
});
