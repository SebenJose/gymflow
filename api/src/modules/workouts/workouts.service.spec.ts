import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { User } from '../users/entities/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import { WORKOUT_MAX_EXERCISES, WORKOUT_MAX_PER_STUDENT } from './dto/workout-constraints.js';
import type { WorkoutExercise } from './entities/workout-exercise.entity.js';
import type { Workout } from './entities/workout.entity.js';
import { WorkoutGoal } from './workout-goal.js';
import type { WorkoutsRepository } from './workouts.repository.js';
import { WorkoutsService } from './workouts.service.js';

describe('WorkoutsService', () => {
  const instructor: AuthUser = { id: 'i1', role: UserRole.Instructor };
  const student: AuthUser = { id: 's1', role: UserRole.Student };
  const otherStudent: AuthUser = { id: 's2', role: UserRole.Student };
  const workout = { id: 'w1', studentId: 's1' } as Workout;

  const repository = {
    findById: vi.fn<WorkoutsRepository['findById']>(),
    findAll: vi.fn<WorkoutsRepository['findAll']>(),
    createWithExercises: vi.fn<WorkoutsRepository['createWithExercises']>(),
    update: vi.fn<WorkoutsRepository['update']>(),
    delete: vi.fn<WorkoutsRepository['delete']>(),
    addExercise: vi.fn<WorkoutsRepository['addExercise']>(),
    updateExercise: vi.fn<WorkoutsRepository['updateExercise']>(),
    deleteExercise: vi.fn<WorkoutsRepository['deleteExercise']>(),
    reorderExercises: vi.fn<WorkoutsRepository['reorderExercises']>(),
    reorderWorkouts: vi.fn<WorkoutsRepository['reorderWorkouts']>(),
  };
  const usersService = { findById: vi.fn<UsersService['findById']>() };
  // Os mocks cobrem só os métodos que o service chama.
  const service = new WorkoutsService(
    repository as unknown as WorkoutsRepository,
    usersService as unknown as UsersService,
  );

  const userWith = (role: UserRole): User => ({ id: 's1', role }) as User;
  const squat = { name: 'Agachamento', sets: 4, reps: 10 };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('create', () => {
    it('cria a ficha em nome do instrutor, com campos opcionais nulos', async () => {
      usersService.findById.mockResolvedValue(userWith(UserRole.Student));
      repository.createWithExercises.mockResolvedValue('w1');
      repository.findById.mockResolvedValue(workout);

      await service.create(instructor, { studentId: 's1', name: 'Treino A', exercises: [squat] });

      expect(repository.createWithExercises).toHaveBeenCalledWith(
        {
          studentId: 's1',
          instructorId: 'i1',
          name: 'Treino A',
          notes: null,
          focus: null,
          goal: null,
          weeklyFrequency: null,
        },
        [{ ...squat, loadKg: null, restSeconds: null, notes: null }],
        expect.any(Function),
      );
    });

    it('lança 404 quando o aluno deixa de existir dentro da transação', async () => {
      usersService.findById.mockResolvedValue(userWith(UserRole.Student));
      repository.createWithExercises.mockResolvedValue(null);

      await expect(
        service.create(instructor, { studentId: 's1', name: 'Treino A', exercises: [squat] }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('lança 409 quando o aluno já tem o máximo de fichas', async () => {
      usersService.findById.mockResolvedValue(userWith(UserRole.Student));
      repository.createWithExercises.mockImplementation((_data, _exercises, ensureCapacity) => {
        ensureCapacity(WORKOUT_MAX_PER_STUDENT);
        return Promise.resolve('w1');
      });

      await expect(
        service.create(instructor, { studentId: 's1', name: 'Treino A', exercises: [squat] }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('grava foco, objetivo e frequência sugerida', async () => {
      usersService.findById.mockResolvedValue(userWith(UserRole.Student));
      repository.createWithExercises.mockResolvedValue('w1');
      repository.findById.mockResolvedValue(workout);
      const details = {
        focus: 'Peito e tríceps',
        goal: WorkoutGoal.Hypertrophy,
        weeklyFrequency: 2,
      };

      await service.create(instructor, {
        studentId: 's1',
        name: 'Treino A',
        exercises: [squat],
        ...details,
      });

      expect(repository.createWithExercises).toHaveBeenCalledWith(
        expect.objectContaining(details),
        expect.any(Array),
        expect.any(Function),
      );
    });

    it('lança 400 quando o usuário informado não é aluno', async () => {
      usersService.findById.mockResolvedValue(userWith(UserRole.Instructor));

      await expect(
        service.create(instructor, { studentId: 's1', name: 'Treino A', exercises: [squat] }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(repository.createWithExercises).not.toHaveBeenCalled();
    });

    it('propaga o 404 de aluno inexistente', async () => {
      usersService.findById.mockRejectedValue(new NotFoundException());

      await expect(
        service.create(instructor, { studentId: 'x', name: 'Treino A', exercises: [squat] }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('devolve a própria ficha ao aluno', async () => {
      repository.findById.mockResolvedValue(workout);

      await expect(service.findOne(student, 'w1')).resolves.toBe(workout);
    });

    it('responde 404 para ficha de outro aluno', async () => {
      repository.findById.mockResolvedValue(workout);

      await expect(service.findOne(otherStudent, 'w1')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('instrutor vê qualquer ficha', async () => {
      repository.findById.mockResolvedValue(workout);

      await expect(service.findOne(instructor, 'w1')).resolves.toBe(workout);
    });
  });

  describe('404 quando a ficha ou o exercício não existem', () => {
    it('update', async () => {
      repository.update.mockResolvedValue(false);

      await expect(service.update('x', { name: 'B' })).rejects.toBeInstanceOf(NotFoundException);
    });

    it('remove', async () => {
      repository.delete.mockResolvedValue(false);

      await expect(service.remove('x')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('addExercise', async () => {
      repository.addExercise.mockResolvedValue(null);

      await expect(service.addExercise('x', squat)).rejects.toBeInstanceOf(NotFoundException);
    });

    it('updateExercise', async () => {
      repository.updateExercise.mockResolvedValue(null);

      await expect(service.updateExercise('w1', 'x', { reps: 12 })).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('removeExercise', async () => {
      repository.deleteExercise.mockResolvedValue(false);

      await expect(service.removeExercise('w1', 'x')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('addExercise', () => {
    const created = { id: 'e1', position: 3 } as WorkoutExercise;

    /** Simula o repositório: chama a checagem com a contagem atual antes de inserir. */
    function withExerciseCount(count: number): void {
      repository.addExercise.mockImplementation((_workoutId, _data, ensureCapacity) => {
        ensureCapacity(count);
        return Promise.resolve(created);
      });
    }

    it('devolve o exercício criado', async () => {
      repository.addExercise.mockResolvedValue(created);

      await expect(service.addExercise('w1', squat)).resolves.toBe(created);
    });

    it('adiciona quando a ficha está um abaixo do limite', async () => {
      withExerciseCount(WORKOUT_MAX_EXERCISES - 1);

      await expect(service.addExercise('w1', squat)).resolves.toBe(created);
    });

    it('lança 409 quando a ficha já está no limite', async () => {
      withExerciseCount(WORKOUT_MAX_EXERCISES);

      await expect(service.addExercise('w1', squat)).rejects.toThrow(
        new ConflictException(`A ficha já tem o máximo de ${WORKOUT_MAX_EXERCISES} exercícios`),
      );
    });
  });

  describe('reorderExercises', () => {
    /** Simula o repositório: confere a ordem contra os exercícios atuais antes de gravar. */
    function withCurrentExercises(currentIds: string[]): void {
      repository.reorderExercises.mockImplementation((_workoutId, _ids, ensureSameExercises) => {
        ensureSameExercises(currentIds);
        return Promise.resolve(true);
      });
    }

    it('grava a nova ordem e devolve a ficha atualizada', async () => {
      withCurrentExercises(['e1', 'e2', 'e3']);
      repository.findById.mockResolvedValue(workout);

      await expect(service.reorderExercises('w1', ['e3', 'e1', 'e2'])).resolves.toBe(workout);
      expect(repository.reorderExercises).toHaveBeenCalledWith(
        'w1',
        ['e3', 'e1', 'e2'],
        expect.any(Function),
      );
    });

    it.each([
      ['falta um exercício', ['e1', 'e2']],
      ['sobra um exercício de outra ficha', ['e1', 'e2', 'e3', 'x9']],
      ['troca um exercício por outro', ['e1', 'e2', 'x9']],
      ['repete um exercício', ['e1', 'e2', 'e2']],
    ])('lança 400 quando a ordem %s', async (_case, requested) => {
      withCurrentExercises(['e1', 'e2', 'e3']);

      await expect(service.reorderExercises('w1', requested)).rejects.toThrow(
        new BadRequestException('A nova ordem deve conter exatamente os exercícios da ficha'),
      );
    });

    it('lança 404 quando a ficha não existe', async () => {
      repository.reorderExercises.mockResolvedValue(false);

      await expect(service.reorderExercises('w1', ['e1'])).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('reorderWorkouts', () => {
    /** Simula o repositório: confere a ordem contra as fichas atuais do aluno antes de gravar. */
    function withCurrentWorkouts(currentIds: string[]): void {
      repository.reorderWorkouts.mockImplementation((_studentId, _ids, ensureSameWorkouts) => {
        ensureSameWorkouts(currentIds);
        return Promise.resolve(true);
      });
    }

    beforeEach(() => {
      usersService.findById.mockResolvedValue(userWith(UserRole.Student));
    });

    it('lança 404 quando o id não é de um aluno', async () => {
      usersService.findById.mockResolvedValue(userWith(UserRole.Instructor));

      await expect(service.reorderWorkouts('s1', ['w1'])).rejects.toBeInstanceOf(NotFoundException);
      expect(repository.reorderWorkouts).not.toHaveBeenCalled();
    });

    it('lança 404 quando o aluno deixa de existir dentro da transação', async () => {
      repository.reorderWorkouts.mockResolvedValue(false);

      await expect(service.reorderWorkouts('s1', ['w1'])).rejects.toBeInstanceOf(NotFoundException);
    });

    it('grava a nova ordem e devolve as fichas do aluno', async () => {
      withCurrentWorkouts(['w1', 'w2']);
      repository.findAll.mockResolvedValue([workout]);

      await expect(service.reorderWorkouts('s1', ['w2', 'w1'])).resolves.toEqual([workout]);
      expect(repository.reorderWorkouts).toHaveBeenCalledWith(
        's1',
        ['w2', 'w1'],
        expect.any(Function),
      );
      expect(repository.findAll).toHaveBeenCalledWith({ studentId: 's1' });
    });

    it.each([
      ['falta uma ficha', ['w1']],
      ['traz ficha de outro aluno', ['w1', 'w2', 'x9']],
      ['repete uma ficha', ['w1', 'w1']],
    ])('lança 400 quando a ordem %s', async (_case, requested) => {
      withCurrentWorkouts(['w1', 'w2']);

      await expect(service.reorderWorkouts('s1', requested)).rejects.toThrow(
        new BadRequestException('A nova ordem deve conter exatamente as fichas do aluno'),
      );
    });
  });
});
