'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Assessment } from '../schemas/assessment-schema';
import { listStudentAssessments } from '../services/assessments-service';
import { useAssessmentForm, type UseAssessmentFormResult } from './use-assessment-form';

export type UseStudentAssessmentsResult = {
  list: UseAsyncResult<Assessment[]>;
  creation: UseAssessmentFormResult;
};

// Quem usa remonta com `key={studentId}` ao trocar de aluno: a lista carrega uma vez.
export function useStudentAssessments(studentId: string): UseStudentAssessmentsResult {
  const list = useAsync(() => listStudentAssessments(studentId));
  const creation = useAssessmentForm(studentId, list.reload);
  return { list, creation };
}
