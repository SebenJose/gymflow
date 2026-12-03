import { PhysicalAssessment } from '../../modules/assessments/entities/physical-assessment.entity.js';
import { pick, type SeedContext } from './seed-context.js';
import type { SeedUserKey } from './seed-data.js';
import { addDays } from './seed-dates.js';

// Dias contados a partir de hoje, para os dados não envelhecerem.
const SEED_ASSESSMENTS: readonly {
  student: SeedUserKey;
  assessor: SeedUserKey;
  daysAgo: number;
  weightKg: number;
  bodyFatPercent: number | null;
  notes: string | null;
  nextInDays: number | null;
}[] = [
  {
    student: 'ana',
    assessor: 'carla',
    daysAgo: 120,
    weightKg: 64.2,
    bodyFatPercent: 27.1,
    notes: 'Avaliação inicial.',
    nextInDays: null,
  },
  {
    student: 'ana',
    assessor: 'carla',
    daysAgo: 45,
    weightKg: 62.8,
    bodyFatPercent: 25.4,
    notes: 'Boa evolução; manter a frequência de 3 treinos por semana.',
    nextInDays: 15,
  },
  {
    student: 'bruno',
    assessor: 'rafael',
    daysAgo: 30,
    weightKg: 81.5,
    bodyFatPercent: null,
    notes: null,
    nextInDays: 30,
  },
];

/** Avaliações físicas: a mais recente de cada aluno traz a próxima reavaliação. */
export async function seedAssessments({ manager, today, users }: SeedContext): Promise<void> {
  await manager.save(
    SEED_ASSESSMENTS.map((seed) =>
      manager.create(PhysicalAssessment, {
        studentId: pick(users, seed.student).id,
        assessorId: pick(users, seed.assessor).id,
        assessedOn: addDays(today, -seed.daysAgo),
        weightKg: seed.weightKg,
        bodyFatPercent: seed.bodyFatPercent,
        notes: seed.notes,
        nextAssessmentOn: seed.nextInDays === null ? null : addDays(today, seed.nextInDays),
      }),
    ),
  );
}
