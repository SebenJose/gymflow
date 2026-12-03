import type { Assessment } from '../schemas/assessment-schema';

const NUMBER_LOCALE = 'pt-BR';
const MAX_FRACTION_DIGITS = 1;

export type AssessmentSummary = {
  lastOn: string | undefined;
  // Vale a próxima reavaliação marcada na avaliação mais recente.
  nextOn: string | undefined;
};

/** A API devolve as avaliações da mais recente para a mais antiga. */
export function summarizeAssessments(assessments: readonly Assessment[]): AssessmentSummary {
  const latest = assessments.at(0);
  return { lastOn: latest?.assessedOn, nextOn: latest?.nextAssessmentOn ?? undefined };
}

// "72,5 kg · 18,2% de gordura"
export function describeMeasures(assessment: Assessment): string {
  const format = (value: number): string =>
    value.toLocaleString(NUMBER_LOCALE, { maximumFractionDigits: MAX_FRACTION_DIGITS });
  const parts = [`${format(assessment.weightKg)} kg`];
  if (assessment.bodyFatPercent !== null) {
    parts.push(`${format(assessment.bodyFatPercent)}% de gordura`);
  }
  return parts.join(' · ');
}
