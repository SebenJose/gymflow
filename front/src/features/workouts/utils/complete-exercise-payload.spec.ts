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
        { done: false, reps: '10', loadKg: '22,5' },
        { done: false, reps: '10', loadKg: '22,5' },
        { done: false, reps: '10', loadKg: '22,5' },
      ],
      notes: '',
    });
  });

  it('deixa a carga vazia para exercício sem carga', () => {
    expect(toCompleteExerciseDefaults({ ...exercise, sets: 1, loadKg: null }).sets).toEqual([
      { done: false, reps: '10', loadKg: '' },
    ]);
  });
});

describe('toCompleteExerciseBody', () => {
  it('converte texto em número, carga vazia em null e comentário vazio em null', () => {
    expect(
      toCompleteExerciseBody({
        sets: [
          { done: false, reps: '12', loadKg: '32,5' },
          { done: false, reps: '8', loadKg: '' },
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

  it('com séries marcadas, envia só as marcadas', () => {
    expect(
      toCompleteExerciseBody({
        sets: [
          { done: true, reps: '12', loadKg: '20' },
          { done: false, reps: '12', loadKg: '20' },
          { done: true, reps: '10', loadKg: '22,5' },
        ],
        notes: 'pesado',
      }),
    ).toEqual({
      completedSets: [
        { reps: 12, loadKg: 20 },
        { reps: 10, loadKg: 22.5 },
      ],
      notes: 'pesado',
    });
  });
});
