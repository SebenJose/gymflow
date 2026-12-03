import { api } from '@/lib/api-client';
import {
  assessmentListSchema,
  assessmentSchema,
  type Assessment,
} from '../schemas/assessment-schema';

const ASSESSMENTS_PATH = '/assessments';

// Corpo de POST /assessments.
export type AssessmentPayload = {
  studentId: string;
  assessedOn: string;
  weightKg: number;
  bodyFatPercent?: number;
  notes?: string;
  nextAssessmentOn?: string;
};

export function listMyAssessments(): Promise<Assessment[]> {
  return api.get(`${ASSESSMENTS_PATH}/me`, assessmentListSchema);
}

// Instrutor e admin (a API exige o papel de equipe).
export function listStudentAssessments(studentId: string): Promise<Assessment[]> {
  return api.get(ASSESSMENTS_PATH, assessmentListSchema, { studentId });
}

export function createAssessment(payload: AssessmentPayload): Promise<Assessment> {
  return api.post(ASSESSMENTS_PATH, assessmentSchema, payload);
}
