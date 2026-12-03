import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type EntityManager, type FindOptionsWhere, type Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import type { UpdateExerciseDto } from './dto/update-exercise.dto.js';
import type { UpdateWorkoutDto } from './dto/update-workout.dto.js';
import { type ExerciseData, WorkoutExercise } from './entities/workout-exercise.entity.js';
import { type NewWorkout, Workout } from './entities/workout.entity.js';

const WITH_DETAILS = { student: true, instructor: true, exercises: true } as const;
const EXERCISES_IN_ORDER = { exercises: { position: 'ASC' } } as const;
// Fichas de um aluno: na ordem da equipe; empate (não deveria haver) vai da mais antiga, e o id
// desempata de vez para a lista nunca mudar sozinha.
const ORDER_FOR_STUDENT = {
  position: 'ASC',
  createdAt: 'ASC',
  id: 'ASC',
  ...EXERCISES_IN_ORDER,
} as const;
// Lista geral (vários alunos): a posição só tem sentido dentro de um aluno, então mais nova primeiro.
const ORDER_ALL = { createdAt: 'DESC', id: 'ASC', ...EXERCISES_IN_ORDER } as const;

@Injectable()
export class WorkoutsRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  findById(id: string): Promise<Workout | null> {
    return this.workouts().findOne({
      where: { id },
      relations: WITH_DETAILS,
      order: EXERCISES_IN_ORDER,
    });
  }

  findAll(filter: { studentId?: string }): Promise<Workout[]> {
    if (filter.studentId === undefined) {
      return this.workouts().find({ relations: WITH_DETAILS, order: ORDER_ALL });
    }
    const where: FindOptionsWhere<Workout> = { studentId: filter.studentId };
    return this.workouts().find({ where, relations: WITH_DETAILS, order: ORDER_FOR_STUDENT });
  }

  /**
   * Cria a ficha no fim da lista do aluno e os exercícios na ordem recebida, na mesma transação.
   * O aluno fica travado para duas fichas criadas juntas não ganharem a mesma posição nem
   * furarem o limite: `ensureCapacity` recebe a contagem atual já sob o lock e lança para desfazer.
   * Retorna `null` se o aluno deixou de existir.
   */
  createWithExercises(
    data: NewWorkout,
    exercises: ExerciseData[],
    ensureCapacity: (workoutCount: number) => void,
  ): Promise<string | null> {
    return this.dataSource.transaction(async (manager) => {
      if (!(await lockStudent(manager, data.studentId))) return null;
      ensureCapacity(await manager.countBy(Workout, { studentId: data.studentId }));
      const last = await manager.findOne(Workout, {
        where: { studentId: data.studentId },
        order: { position: 'DESC' },
      });
      const position = last === null ? 0 : last.position + 1;
      const workout = await manager.save(manager.create(Workout, { ...data, position }));
      await manager.save(
        exercises.map((exercise, position) =>
          manager.create(WorkoutExercise, { ...exercise, position, workoutId: workout.id }),
        ),
      );
      return workout.id;
    });
  }

  /** Retorna se a ficha existia. */
  async update(id: string, data: UpdateWorkoutDto): Promise<boolean> {
    const workout = await this.workouts().findOneBy({ id });
    if (workout === null) {
      return false;
    }
    await this.workouts().save(this.workouts().merge(workout, data));
    return true;
  }

  /**
   * Trava o aluno, como a troca de ordem, para uma não passar por cima da outra, e renumera as
   * fichas restantes. A data de atualização delas não muda (o UPDATE não passa pelo TypeORM).
   */
  delete(id: string): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const workout = await manager.findOne(Workout, {
        where: { id },
        select: { studentId: true },
      });
      if (workout === null) return false;
      if (!(await lockStudent(manager, workout.studentId))) return false;
      const result = await manager.delete(Workout, { id });
      // Renumera as que ficaram (0..n-1): sem buracos, a próxima posição nunca cresce sem limite.
      await manager.query(
        `UPDATE workouts w SET position = ranked.position
         FROM (
           SELECT id, (row_number() OVER (ORDER BY position, created_at, id) - 1) AS position
           FROM workouts WHERE student_id = $1
         ) ranked
         WHERE w.id = ranked.id AND w.position <> ranked.position`,
        [workout.studentId],
      );
      return (result.affected ?? 0) > 0;
    });
  }

  /**
   * Adiciona o exercício ao fim da ficha. A linha da ficha fica travada durante a transação,
   * para duas inclusões simultâneas não ganharem a mesma posição nem furarem o limite:
   * `ensureCapacity` recebe a contagem atual já sob o lock e lança para desfazer a transação.
   * Retorna `null` se a ficha não existir.
   */
  addExercise(
    workoutId: string,
    data: ExerciseData,
    ensureCapacity: (exerciseCount: number) => void,
  ): Promise<WorkoutExercise | null> {
    return this.dataSource.transaction(async (manager) => {
      const workout = await manager.findOne(Workout, {
        where: { id: workoutId },
        lock: { mode: 'pessimistic_write' },
      });
      if (workout === null) {
        return null;
      }
      ensureCapacity(await manager.countBy(WorkoutExercise, { workoutId }));
      const last = await manager.findOne(WorkoutExercise, {
        where: { workoutId },
        order: { position: 'DESC' },
      });
      const position = last === null ? 0 : last.position + 1;
      return manager.save(manager.create(WorkoutExercise, { ...data, position, workoutId }));
    });
  }

  /**
   * Grava a nova ordem com a ficha travada, para não disputar com uma inclusão ou remoção
   * simultânea: `ensureSameExercises` recebe os ids atuais já sob o lock e lança para desfazer a
   * transação. Retorna se a ficha existia.
   */
  reorderExercises(
    workoutId: string,
    exerciseIds: readonly string[],
    ensureSameExercises: (currentIds: string[]) => void,
  ): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const workout = await manager.findOne(Workout, {
        where: { id: workoutId },
        lock: { mode: 'pessimistic_write' },
      });
      if (workout === null) {
        return false;
      }
      const current = await manager.find(WorkoutExercise, {
        where: { workoutId },
        select: { id: true },
      });
      ensureSameExercises(current.map((exercise) => exercise.id));
      for (const [position, id] of exerciseIds.entries()) {
        await manager.update(WorkoutExercise, { id, workoutId }, { position });
      }
      return true;
    });
  }

  /**
   * Grava a ordem das fichas do aluno com ele travado, para não disputar com uma ficha criada ou
   * removida ao mesmo tempo: `ensureSameWorkouts` recebe os ids atuais já sob o lock e lança para
   * desfazer a transação. A data de atualização das fichas não muda (o UPDATE não passa pelo
   * TypeORM): trocar a ordem não altera o conteúdo, e ela marca a ficha como recente.
   * Retorna se o aluno ainda existia.
   */
  reorderWorkouts(
    studentId: string,
    workoutIds: readonly string[],
    ensureSameWorkouts: (currentIds: string[]) => void,
  ): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      if (!(await lockStudent(manager, studentId))) return false;
      const current = await manager.find(Workout, { where: { studentId }, select: { id: true } });
      ensureSameWorkouts(current.map((workout) => workout.id));
      // Um UPDATE só, com a posição de cada id vinda do índice no array.
      await manager.query(
        `UPDATE workouts w SET position = v.position - 1
         FROM unnest($1::uuid[]) WITH ORDINALITY AS v(id, position)
         WHERE w.id = v.id AND w.student_id = $2`,
        [workoutIds, studentId],
      );
      return true;
    });
  }

  /** Retorna `null` se o exercício não existir nessa ficha. */
  async updateExercise(
    workoutId: string,
    exerciseId: string,
    data: UpdateExerciseDto,
  ): Promise<WorkoutExercise | null> {
    const exercise = await this.exercises().findOneBy({ id: exerciseId, workoutId });
    if (exercise === null) {
      return null;
    }
    return this.exercises().save(this.exercises().merge(exercise, data));
  }

  async deleteExercise(workoutId: string, exerciseId: string): Promise<boolean> {
    const result = await this.exercises().delete({ id: exerciseId, workoutId });
    return (result.affected ?? 0) > 0;
  }

  private workouts(): Repository<Workout> {
    return this.dataSource.getRepository(Workout);
  }

  private exercises(): Repository<WorkoutExercise> {
    return this.dataSource.getRepository(WorkoutExercise);
  }
}

/**
 * Serializa criação, remoção e troca de ordem das fichas do aluno. `for_no_key_update` não
 * conflita com as travas de chave estrangeira: conclusões e sessões do aluno seguem livres.
 * Retorna se o aluno ainda existe.
 */
async function lockStudent(manager: EntityManager, studentId: string): Promise<boolean> {
  const student = await manager.findOne(User, {
    where: { id: studentId },
    select: { id: true },
    lock: { mode: 'for_no_key_update' },
  });
  return student !== null;
}
