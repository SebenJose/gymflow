import { describe, expect, it } from 'vitest';
import type { Exercise } from '../schemas/workout-schema';
import { toCompleteExerciseBody, toCompleteExerciseDefaults } from './complete-exercise-payload';

const exercise: Exercise = {
  id: 'e1',
  position: 0,
  name: 'Supino inclinado',
  sets: 3,
  reps: 10,
  loadKg: 22.5,
  restSeconds: 90,
  notes: null,
};

describe('toCompleteExerciseDefaults', () => {
  it('preenche uma linha por série prescrita, com a carga no formato brasileiro', () => {
    expect(toCompleteExerciseDefaults(exercise)).toEqual({
      sets: [
        { reps: '10', loadKg: '22,5' },
        { reps: '10', loadKg: '22,5' },
        { reps: '10', loadKg: '22,5' },
      ],
      notes: '',
    });
  });

  it('deixa a carga vazia para exercício sem carga', () => {
    expect(toCompleteExerciseDefaults({ ...exercise, sets: 1, loadKg: null }).sets).toEqual([
      { reps: '10', loadKg: '' },
    ]);
  });
});

describe('toCompleteExerciseBody', () => {
  it('converte texto em número, carga vazia em null e comentário vazio em null', () => {
    expect(
      toCompleteExerciseBody({
        sets: [
          { reps: '12', loadKg: '32,5' },
          { reps: '8', loadKg: '' },
        ],
        notes: '',
      }),
    ).toEqual({
      completedSets: [
        { reps: 12, loadKg: 32.5 },
        { reps: 8, loadKg: null },
      ],
      notes: null,
    });
  });
});
