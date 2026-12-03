import { ValidateBy, ValidateIf } from 'class-validator';
import { MONTHLY_WORKOUT_GOAL_MAX, MONTHLY_WORKOUT_GOAL_MIN } from './user-constraints.js';

const GOAL_MESSAGE = `A meta deve ser um número inteiro de ${MONTHLY_WORKOUT_GOAL_MIN} a ${MONTHLY_WORKOUT_GOAL_MAX}, ou null para remover`;

function isGoalInRange(value: unknown): boolean {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MONTHLY_WORKOUT_GOAL_MIN &&
    value <= MONTHLY_WORKOUT_GOAL_MAX
  );
}

/** Meta mensal de treinos do aluno. O campo é obrigatório; `null` remove a meta. */
export class UpdateWorkoutGoalDto {
  @ValidateIf((_dto: object, value: unknown) => value !== null)
  @ValidateBy({
    name: 'isWorkoutGoal',
    validator: {
      validate: (value): boolean => isGoalInRange(value),
      defaultMessage: (): string => GOAL_MESSAGE,
    },
  })
  monthlyWorkoutGoal: number | null;
}
