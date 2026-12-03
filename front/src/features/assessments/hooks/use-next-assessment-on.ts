'use client';

import { summarizeAssessments } from '../utils/assessment-summary';
import { useMyAssessments } from './use-my-assessments';

// Data da próxima reavaliação do aluno logado. Sem data marcada (ou se a carga falhar), undefined:
// é uma informação de apoio, e quem a mostra simplesmente a omite.
export function useNextAssessmentOn(): string | undefined {
  const { data } = useMyAssessments();
  return data === undefined ? undefined : summarizeAssessments(data).nextOn;
}
