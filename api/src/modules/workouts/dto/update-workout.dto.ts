import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { WorkoutGoal } from '../workout-goal.js';
import { WORKOUT_NAME_MAX_LENGTH, WORKOUT_NOTES_MAX_LENGTH } from './workout-constraints.js';
import { IsWeeklyFrequency, IsWorkoutFocus, IsWorkoutGoal } from './workout-details-validation.js';

/**
 * Altera os dados da ficha; os exercícios têm rotas próprias. Em foco, objetivo e frequência,
 * `null` limpa o valor e ausente mantém o atual (`IsOptional` aceita os dois).
 */
export class UpdateWorkoutDto {
  @IsOptional()
  @IsString({ message: 'O nome da ficha deve ser um texto' })
  @IsNotEmpty({ message: 'O nome da ficha não pode ficar vazio' })
  @MaxLength(WORKOUT_NAME_MAX_LENGTH, {
    message: `O nome da ficha deve ter no máximo ${WORKOUT_NAME_MAX_LENGTH} caracteres`,
  })
  name?: string;

  @IsOptional()
  @IsString({ message: 'A observação deve ser um texto' })
  @MaxLength(WORKOUT_NOTES_MAX_LENGTH, {
    message: `A observação deve ter no máximo ${WORKOUT_NOTES_MAX_LENGTH} caracteres`,
  })
  notes?: string;

  @IsOptional()
  @IsWorkoutFocus()
  focus?: string | null;

  @IsOptional()
  @IsWorkoutGoal()
  goal?: WorkoutGoal | null;

  @IsOptional()
  @IsWeeklyFrequency()
  weeklyFrequency?: number | null;
}
