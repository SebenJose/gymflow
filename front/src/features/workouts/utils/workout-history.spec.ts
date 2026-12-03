import { describe, expect, it } from 'vitest';
import type { Completion, Workout } from '../schemas/workout-schema';
import { summarizeWorkoutHistory, workoutLetter } from './workout-history';

const TODAY = '2026-12-03';

function exercise(id: string): Workout['exercises'][number] {
  return {
    id,
    position: 0,
    name: `Exercício ${id}`,
    sets: 3,
    reps: 10,
    loadKg: null,
    restSeconds: null,
    notes: null,
  };
}

const WORKOUT: Workout = {
  id: 'A',
  name: 'Treino A',
  notes: null,
  focus: null,
  goal: null,
  weeklyFrequency: null,
  student: { id: 's1', name: 'Ana' },
  instructor: null,
  exercises: [exercise('e1'), exercise('e2')],
  createdAt: '2026-11-01T12:00:00.000Z',
  updatedAt: '2026-11-01T12:00:00.000Z',
};

function done(exerciseId: string, completedOn: string, workoutId = 'A'): Completion {
  return {
    id: `${exerciseId}-${completedOn}`,
    studentId: 's1',
    workoutId,
    exerciseId,
    workoutName: 'Treino A',
    exerciseName: exerciseId,
    sets: 3,
    reps: 10,
    loadKg: null,
    completedSets: [],
    notes: null,
    completedOn,
    completedAt: `${completedOn}T12:00:00.000Z`,
  };
}

describe('summarizeWorkoutHistory', () => {
  it('nunca feita: não iniciada, sem data', () => {
    expect(summarizeWorkoutHistory(WORKOUT, [], TODAY, null)).toEqual({
      lastDoneOn: undefined,
      completed: 0,
      total: 2,
      status: 'not-started',
    });
  });

  it('todos os exercícios no último dia: concluída, mesmo em dia anterior', () => {
    const history = summarizeWorkoutHistory(
      WORKOUT,
      [done('e1', '2026-11-30'), done('e2', '2026-11-30'), done('e1', '2026-11-20')],
      TODAY,
      null,
    );
    expect(history).toMatchObject({ lastDoneOn: '2026-11-30', completed: 2, status: 'done' });
  });

  it('parte feita hoje: em andamento; parte feita antes: incompleta', () => {
    expect(summarizeWorkoutHistory(WORKOUT, [done('e1', TODAY)], TODAY, null).status).toBe(
      'in-progress',
    );
    expect(summarizeWorkoutHistory(WORKOUT, [done('e1', '2026-12-01')], TODAY, null)).toMatchObject(
      { completed: 1, status: 'incomplete' },
    );
  });

  it('treino aberto desta ficha conta como em andamento', () => {
    expect(summarizeWorkoutHistory(WORKOUT, [], TODAY, 'A').status).toBe('in-progress');
  });

  it('ignora conclusões de outras fichas', () => {
    const history = summarizeWorkoutHistory(WORKOUT, [done('x1', TODAY, 'B')], TODAY, null);
    expect(history.status).toBe('not-started');
  });
});

describe('workoutLetter', () => {
  it('segue a ordem da lista', () => {
    expect([0, 1, 2].map(workoutLetter)).toEqual(['A', 'B', 'C']);
  });
});
