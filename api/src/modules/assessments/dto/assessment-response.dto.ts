import { type PersonSummary, toPersonSummary } from '../../users/dto/person-summary.js';
import type { PhysicalAssessment } from '../entities/physical-assessment.entity.js';

/** Espera a avaliação carregada com `assessor`. */
export class AssessmentResponseDto {
  readonly id: string;
  readonly studentId: string;
  readonly assessor: PersonSummary | null;
  readonly assessedOn: string;
  readonly weightKg: number;
  readonly bodyFatPercent: number | null;
  readonly notes: string | null;
  readonly nextAssessmentOn: string | null;
  readonly createdAt: Date;

  constructor(assessment: PhysicalAssessment) {
    this.id = assessment.id;
    this.studentId = assessment.studentId;
    this.assessor = assessment.assessor === null ? null : toPersonSummary(assessment.assessor);
    this.assessedOn = assessment.assessedOn;
    this.weightKg = assessment.weightKg;
    this.bodyFatPercent = assessment.bodyFatPercent;
    this.notes = assessment.notes;
    this.nextAssessmentOn = assessment.nextAssessmentOn;
    this.createdAt = assessment.createdAt;
  }
}
