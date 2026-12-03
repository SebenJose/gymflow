import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { type CompletionFilter, CompletionsRepository } from './completions.repository.js';
import type { CompleteExerciseDto } from './dto/complete-exercise.dto.js';
import type { CompletedSetData } from './entities/completed-set.entity.js';
import type { ExerciseCompletion } from './entities/exercise-completion.entity.js';
import type { WorkoutExercise } from './entities/workout-exercise.entity.js';
import { WorkoutsService } from './workouts.service.js';

const EXERCISE_NOT_FOUND = 'Exercício não encontrado nesta ficha';
const ALREADY_COMPLETED = 'Este exercício já foi concluído hoje';
const NOTHING_TO_UNDO = 'Nenhuma conclusão deste exercício registrada hoje';
const INVALID_RANGE = 'A data inicial não pode ser depois da data final';

@Injectable()
export class CompletionsService {
  constructor(
    private readonly completionsRepository: CompletionsRepository,
    private readonly workoutsService: WorkoutsService,
    private readonly clock: Clock,
  ) {}

  /**
   * Registra que o aluno concluiu hoje um exercício da própria ficha, com as séries feitas e um
   * comentário opcional. Sem séries informadas, vale o que a ficha prescreve.
   */
  async complete(
    student: AuthUser,
    workoutId: string,
    exerciseId: string,
    dto: CompleteExerciseDto,
  ): Promise<ExerciseCompletion> {
    // Ficha de outro aluno responde 404 aqui.
    const workout = await this.workoutsService.findOne(student, workoutId);
    const exercise = workout.exercises.find((candidate) => candidate.id === exerciseId);
    if (exercise === undefined) {
      throw new NotFoundException(EXERCISE_NOT_FOUND);
    }

    try {
      return await this.completionsRepository.create({
        studentId: student.id,
        workoutId: workout.id,
        exerciseId: exercise.id,
        workoutName: workout.name,
        exerciseName: exercise.name,
        sets: exercise.sets,
        reps: exercise.reps,
        loadKg: exercise.loadKg,
        completedSets: (dto.completedSets ?? prescribedSets(exercise)).map((set, index) => ({
          setNumber: index + 1,
          reps: set.reps,
          loadKg: set.loadKg ?? null,
        })),
        notes: dto.notes ?? null,
        completedOn: this.clock.today(),
        completedAt: this.clock.now(),
      });
    } catch (error) {
      throw isUniqueViolation(error) ? new ConflictException(ALREADY_COMPLETED) : error;
    }
  }

  /** Desfaz a conclusão de hoje (ex.: o aluno marcou o exercício errado). */
  async undoToday(student: AuthUser, workoutId: string, exerciseId: string): Promise<void> {
    await this.workoutsService.findOne(student, workoutId);
    const removed = await this.completionsRepository.deleteForDay(
      student.id,
      exerciseId,
      this.clock.today(),
    );
    if (!removed) {
      throw new NotFoundException(NOTHING_TO_UNDO);
    }
  }

  findHistory(filter: CompletionFilter): Promise<ExerciseCompletion[]> {
    if (filter.from !== undefined && filter.to !== undefined && filter.from > filter.to) {
      throw new BadRequestException(INVALID_RANGE);
    }
    return this.completionsRepository.findAll(filter);
  }
}

/** O que a ficha prescreve, série a série, para quem conclui sem detalhar. */
function prescribedSets(exercise: WorkoutExercise): CompletedSetData[] {
  return Array.from({ length: exercise.sets }, () => ({
    reps: exercise.reps,
    loadKg: exercise.loadKg,
  }));
}
