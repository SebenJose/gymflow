'use client';

import type { ReactElement } from 'react';
import { formatDate } from '@/lib/format';
import { useMyAssessments } from '../hooks/use-my-assessments';
import { summarizeAssessments } from '../utils/assessment-summary';

// "Próxima reavaliação em 15/12/2026" para o aluno. Sem data marcada (ou se a carga falhar), não
// mostra nada: é uma informação de apoio, não o conteúdo da tela.
export function NextAssessmentNote(): ReactElement | null {
  const { data } = useMyAssessments();
  const nextOn = data === undefined ? undefined : summarizeAssessments(data).nextOn;
  if (nextOn === undefined) return null;
  return <p className="text-sm text-muted">Próxima reavaliação em {formatDate(nextOn)}</p>;
}
