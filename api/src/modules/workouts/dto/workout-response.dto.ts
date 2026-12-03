import { type PersonSummary, toPersonSummary } from '../../users/dto/person-summary.js';
import type { Workout } from '../entities/workout.entity.js';
import type { WorkoutGoal } from '../workout-goal.js';
import { ExerciseResponseDto } from './exercise-response.dto.js';

/** Espera a ficha carregada com `student`, `instructor` e `exercises` (já ordenados). */
export class WorkoutResponseDto {
  readonly id: string;
  readonly name: string;
  readonly notes: string | null;
  readonly focus: string | null;
  readonly goal: WorkoutGoal | null;
  readonly weeklyFrequency: number | null;
  readonly student: PersonSummary;
  readonly instructor: PersonSummary | null;
  readonly exercises: ExerciseResponseDto[];
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(workout: Workout) {
    this.id = workout.id;
    this.name = workout.name;
    this.notes = workout.notes;
    this.focus = workout.focus;
    this.goal = workout.goal;
    this.weeklyFrequency = workout.weeklyFrequency;
    this.student = toPersonSummary(workout.student);
    this.instructor = workout.instructor === null ? null : toPersonSummary(workout.instructor);
    this.exercises = workout.exercises.map((exercise) => new ExerciseResponseDto(exercise));
    this.createdAt = workout.createdAt;
    this.updatedAt = workout.updatedAt;
  }
}
