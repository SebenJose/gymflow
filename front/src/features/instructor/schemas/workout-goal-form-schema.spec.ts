import { describe, expect, it } from 'vitest';
import { workoutGoalFormSchema } from './workout-goal-form-schema';

describe('workoutGoalFormSchema', () => {
  it('aceita inteiros de 1 a 31', () => {
    expect(workoutGoalFormSchema.safeParse({ goal: '1' }).success).toBe(true);
    expect(workoutGoalFormSchema.safeParse({ goal: ' 31 ' }).success).toBe(true);
  });

  it('recusa vazio, zero, acima de 31 e decimais', () => {
    for (const goal of ['', '0', '32', '12,5', 'abc']) {
      expect(workoutGoalFormSchema.safeParse({ goal }).success).toBe(false);
    }
  });
});
