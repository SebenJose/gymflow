import { z } from 'zod';

// Espelha AssessmentResponseDto da API.
export const assessmentSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  assessor: z.object({ id: z.string(), name: z.string() }).nullable(),
  assessedOn: z.string(),
  weightKg: z.number(),
  bodyFatPercent: z.number().nullable(),
  notes: z.string().nullable(),
  nextAssessmentOn: z.string().nullable(),
  createdAt: z.string(),
});

export const assessmentListSchema = z.array(assessmentSchema);

export type Assessment = z.infer<typeof assessmentSchema>;
