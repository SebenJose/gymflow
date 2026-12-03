import { ExerciseCompletion } from '../../modules/workouts/entities/exercise-completion.entity.js';
import { WorkoutExercise } from '../../modules/workouts/entities/workout-exercise.entity.js';
import { WorkoutSession } from '../../modules/workouts/entities/workout-session.entity.js';
import { Workout } from '../../modules/workouts/entities/workout.entity.js';
import { SEED_WORKOUTS } from './seed-activities.js';
import { pick, type SeedContext, type SeedScope } from './seed-context.js';
import { addDays, atBusinessTime } from './seed-dates.js';

const WORKOUT_TIME = '19:00';
// Os treinos do seed começam 50 min antes das conclusões, com 5 min de pausa: 45 min de treino.
const SESSION_START_TIME = '18:10';
const SESSION_PAUSED_SECONDS = 300;

type SeedWorkout = (typeof SEED_WORKOUTS)[number];

export async function seedWorkouts(context: SeedContext): Promise<void> {
  const { manager, users } = context;
  // Posição na lista de cada aluno, na ordem em que as fichas aparecem no seed (Treino A, B…).
  const nextPosition = new Map<string, number>();
  for (const seed of SEED_WORKOUTS) {
    const studentId = pick(users, seed.student).id;
    const position = nextPosition.get(studentId) ?? 0;
    nextPosition.set(studentId, position + 1);
    const workout = await manager.save(
      manager.create(Workout, {
        studentId,
        position,
        instructorId: pick(users, seed.instructor).id,
        name: seed.name,
        notes: seed.notes ?? null,
        focus: seed.focus,
        goal: seed.goal,
        weeklyFrequency: seed.weeklyFrequency,
      }),
    );
    const exercises = await manager.save(
      seed.exercises.map((exercise, position) =>
        manager.create(WorkoutExercise, {
          workoutId: workout.id,
          position,
          name: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
          loadKg: exercise.loadKg ?? null,
          restSeconds: exercise.restSeconds ?? null,
          notes: null,
        }),
      ),
    );
    await manager.save(buildCompletions(context, seed, workout, exercises));
    await manager.save(buildSessions(context, seed, workout));
  }
}

/** Histórico de exercícios concluídos nos dias anteriores, com o snapshot do exercício. */
function buildCompletions(
  { manager, today }: SeedScope,
  seed: SeedWorkout,
  workout: Workout,
  exercises: readonly WorkoutExercise[],
): ExerciseCompletion[] {
  return seed.completedDaysAgo.flatMap(({ daysAgo, positions }) => {
    const day = addDays(today, -daysAgo);
    return positions.map((position) => {
      const exercise = exercises[position];
      if (exercise === undefined) {
        throw new Error(`Seed: exercício ${position} não existe em "${seed.name}"`);
      }
      return manager.create(ExerciseCompletion, {
        studentId: workout.studentId,
        workoutId: workout.id,
        exerciseId: exercise.id,
        workoutName: workout.name,
        exerciseName: exercise.name,
        sets: exercise.sets,
        reps: exercise.reps,
        loadKg: exercise.loadKg,
        completedSets: Array.from({ length: exercise.sets }, (_, index) => ({
          setNumber: index + 1,
          reps: exercise.reps,
          loadKg: exercise.loadKg,
        })),
        notes: seed.completionNotes?.[position] ?? null,
        completedOn: day,
        completedAt: atBusinessTime(day, WORKOUT_TIME),
      });
    });
  });
}

/** Um treino finalizado em cada dia com exercícios concluídos, para o histórico ter duração. */
function buildSessions(
  { manager, today }: SeedScope,
  seed: SeedWorkout,
  workout: Workout,
): WorkoutSession[] {
  return seed.completedDaysAgo.map(({ daysAgo }) => {
    const day = addDays(today, -daysAgo);
    return manager.create(WorkoutSession, {
      studentId: workout.studentId,
      workoutId: workout.id,
      workoutName: workout.name,
      startedAt: atBusinessTime(day, SESSION_START_TIME),
      pausedAt: null,
      pausedSeconds: SESSION_PAUSED_SECONDS,
      finishedAt: atBusinessTime(day, WORKOUT_TIME),
    });
  });
}
