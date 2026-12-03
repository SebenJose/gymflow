import type { CompletedSet } from '../entities/completed-set.entity.js';

export class CompletedSetResponseDto {
  readonly setNumber: number;
  readonly reps: number;
  readonly loadKg: number | null;

  constructor(set: CompletedSet) {
    this.setNumber = set.setNumber;
    this.reps = set.reps;
    this.loadKg = set.loadKg;
  }
}
