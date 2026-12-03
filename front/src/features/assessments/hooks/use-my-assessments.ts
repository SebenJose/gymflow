'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Assessment } from '../schemas/assessment-schema';
import { listMyAssessments } from '../services/assessments-service';

export function useMyAssessments(): UseAsyncResult<Assessment[]> {
  return useAsync(listMyAssessments);
}
