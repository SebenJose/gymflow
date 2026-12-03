'use client';

import { useMemo } from 'react';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Student } from '../schemas/student-schema';
import { listStudents } from '../services/instructor-service';

export type UseStudentsResult = {
  // undefined enquanto a lista não chegou.
  students: Student[] | undefined;
  error: UseAsyncResult<Student[]>['error'];
  reload: () => void;
};

// Só alunos com conta ativa: quem foi desativado não é mais acompanhado.
export function useStudents(): UseStudentsResult {
  const { data, error, reload } = useAsync(listStudents);
  const students = useMemo(() => data?.filter((student) => student.isActive), [data]);
  return { students, error, reload };
}
