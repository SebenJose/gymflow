import { describe, expect, it } from 'vitest';
import type { Completion, Workout } from '@/features/workouts';
import { pickTodayWorkout, workoutActionLabel } from './today-workout';

function workout(id: string): Workout {
  return {
    id,
    name: `Treino ${id}`,
    notes: null,
    focus: null,
    goal: null,
    weeklyFrequency: null,
    student: { id: 's1', name: 'Ana' },
    instructor: null,
    createdAt: '2026-03-01T00:00:00.000Z',
    updatedAt: '2026-03-01T00:00:00.000Z',
    exercises: [
      {
        id: `${id}-e1`,
        position: 0,
        name: 'Supino',
        sets: 3,
        reps: 10,
        loadKg: null,
        restSeconds: null,
        notes: null,
      },
    ],
  };
}

const completionOf: Completion = {
  id: 'c1',
  studentId: 's1',
  workoutId: 'B',
  exerciseId: 'B-e1',
  workoutName: 'Treino B',
  exerciseName: 'Supino',
  sets: 3,
  reps: 10,
  loadKg: null,
  completedSets: [],
  notes: null,
  completedOn: '2026-03-10',
  completedAt: '2026-03-10T12:00:00.000Z',
};

describe('pickTodayWorkout', () => {
  it('prefere a ficha do treino em aberto', () => {
    const picked = pickTodayWorkout(
      [workout('A'), workout('B'), workout('C')],
      [completionOf],
      'C',
    );

    expect(picked).toMatchObject({ workout: { id: 'C' }, isInProgress: true });
  });

  it('sem treino aberto, escolhe a ficha com exercício concluído hoje', () => {
    const picked = pickTodayWorkout([workout('A'), workout('B')], [completionOf], null);

    expect(picked).toMatchObject({ workout: { id: 'B' }, completed: 1, isInProgress: false });
  });

  it('sem nada feito, a primeira ficha', () => {
    expect(pickTodayWorkout([workout('A'), workout('B')], [], null)?.workout.id).toBe('A');
  });

  it('aponta o primeiro exercício não feito hoje como o próximo', () => {
    const base = workout('B');
    const withTwo: Workout = {
      ...base,
      exercises: [
        ...base.exercises,
        {
          id: 'B-e2',
          position: 1,
          name: 'Remada',
          sets: 3,
          reps: 12,
          loadKg: 25,
          restSeconds: 60,
          notes: null,
        },
      ],
    };
    const picked = pickTodayWorkout([withTwo], [completionOf], null);

    expect(picked?.nextExercise?.name).toBe('Remada');
  });

  it('sem exercício pendente, não há próximo', () => {
    expect(pickTodayWorkout([workout('B')], [completionOf], null)?.nextExercise).toBeUndefined();
  });
});

describe('workoutActionLabel', () => {
  it('"Começar treino" antes de começar e "Continuar treino" depois', () => {
    const fresh = pickTodayWorkout([workout('A')], [], null);
    const started = pickTodayWorkout([workout('B')], [completionOf], null);
    const open = pickTodayWorkout([workout('A')], [], 'A');
    if (fresh === undefined || started === undefined || open === undefined) {
      throw new Error('ficha não escolhida');
    }

    expect(workoutActionLabel(fresh)).toBe('Começar treino');
    expect(workoutActionLabel(started)).toBe('Continuar treino');
    expect(workoutActionLabel(open)).toBe('Continuar treino');
  });
});
