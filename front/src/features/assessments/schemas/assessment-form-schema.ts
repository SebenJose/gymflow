import { z } from 'zod';

// Limites espelham api/src/modules/assessments/dto/assessment-constraints.ts. A API valida de novo.
const MIN_WEIGHT_KG = 20;
const MAX_WEIGHT_KG = 400;
const MIN_BODY_FAT_PERCENT = 2;
const MAX_BODY_FAT_PERCENT = 70;
export const ASSESSMENT_NOTES_MAX_LENGTH = 500;

// Aceita vírgula ou ponto, com até 1 casa decimal: "72,5".
const DECIMAL_PATTERN = /^\d+([.,]\d)?$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseDecimal(text: string): number {
  return Number(text.replace(',', '.'));
}

function decimalInRange(text: string, min: number, max: number): boolean {
  return DECIMAL_PATTERN.test(text) && parseDecimal(text) >= min && parseDecimal(text) <= max;
}

// Campos numéricos ficam como texto: o % de gordura vazio é diferente de 0.
export const assessmentFormSchema = z
  .object({
    assessedOn: z.string().regex(DATE_PATTERN, 'Informe a data da avaliação.'),
    weightKg: z
      .string()
      .trim()
      .refine(
        (text) => decimalInRange(text, MIN_WEIGHT_KG, MAX_WEIGHT_KG),
        `Peso: de ${MIN_WEIGHT_KG} a ${MAX_WEIGHT_KG} kg, com até 1 casa decimal.`,
      ),
    bodyFatPercent: z
      .string()
      .trim()
      .refine(
        (text) => text === '' || decimalInRange(text, MIN_BODY_FAT_PERCENT, MAX_BODY_FAT_PERCENT),
        `Gordura: de ${MIN_BODY_FAT_PERCENT}% a ${MAX_BODY_FAT_PERCENT}%, com até 1 casa decimal.`,
      ),
    notes: z
      .string()
      .trim()
      .max(
        ASSESSMENT_NOTES_MAX_LENGTH,
        `As observações devem ter no máximo ${ASSESSMENT_NOTES_MAX_LENGTH} caracteres.`,
      ),
    nextAssessmentOn: z.string(),
  })
  // Datas `YYYY-MM-DD`: a comparação de texto vale.
  .refine(
    (values) => values.nextAssessmentOn === '' || values.nextAssessmentOn > values.assessedOn,
    {
      path: ['nextAssessmentOn'],
      message: 'A próxima reavaliação deve ser depois da avaliação.',
    },
  );

export type AssessmentFormValues = z.infer<typeof assessmentFormSchema>;
