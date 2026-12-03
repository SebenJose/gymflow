import { applyDecorators } from '@nestjs/common';
import { IsEnum, IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';
import { WorkoutGoal } from '../workout-goal.js';
import {
  WORKOUT_FOCUS_MAX_LENGTH,
  WORKOUT_MAX_WEEKLY_FREQUENCY,
  WORKOUT_MIN_WEEKLY_FREQUENCY,
} from './workout-constraints.js';

// Mesmas regras e mensagens no cadastro e na edição da ficha.

export const IsWorkoutFocus = (): PropertyDecorator =>
  applyDecorators(
    IsString({ message: 'O foco deve ser um texto' }),
    IsNotEmpty({ message: 'O foco não pode ficar vazio' }),
    MaxLength(WORKOUT_FOCUS_MAX_LENGTH, {
      message: `O foco deve ter no máximo ${WORKOUT_FOCUS_MAX_LENGTH} caracteres`,
    }),
  );

export const IsWorkoutGoal = (): PropertyDecorator =>
  IsEnum(WorkoutGoal, {
    message: `O objetivo deve ser: ${Object.values(WorkoutGoal).join(', ')}`,
  });

const WEEKLY_FREQUENCY_MESSAGE = `A frequência sugerida deve ser de ${WORKOUT_MIN_WEEKLY_FREQUENCY} a ${WORKOUT_MAX_WEEKLY_FREQUENCY} vezes por semana`;

export const IsWeeklyFrequency = (): PropertyDecorator =>
  applyDecorators(
    IsInt({ message: WEEKLY_FREQUENCY_MESSAGE }),
    Min(WORKOUT_MIN_WEEKLY_FREQUENCY, { message: WEEKLY_FREQUENCY_MESSAGE }),
    Max(WORKOUT_MAX_WEEKLY_FREQUENCY, { message: WEEKLY_FREQUENCY_MESSAGE }),
  );
