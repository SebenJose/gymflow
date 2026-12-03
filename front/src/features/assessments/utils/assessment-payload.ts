import { parseDecimal, type AssessmentFormValues } from '../schemas/assessment-form-schema';
import type { AssessmentPayload } from '../services/assessments-service';

// Opcionais vazios ficam fora do corpo. O schema já validou o formato dos números.
export function toAssessmentPayload(
  studentId: string,
  values: AssessmentFormValues,
): AssessmentPayload {
  return {
    studentId,
    assessedOn: values.assessedOn,
    weightKg: parseDecimal(values.weightKg),
    ...(values.bodyFatPercent !== '' && { bodyFatPercent: parseDecimal(values.bodyFatPercent) }),
    ...(values.notes !== '' && { notes: values.notes }),
    ...(values.nextAssessmentOn !== '' && { nextAssessmentOn: values.nextAssessmentOn }),
  };
}

export function emptyAssessmentForm(today: string): AssessmentFormValues {
  return { assessedOn: today, weightKg: '', bodyFatPercent: '', notes: '', nextAssessmentOn: '' };
}
