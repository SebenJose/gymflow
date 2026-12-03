'use client';

import { ApiError } from '@/lib/api-error';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Student } from '../schemas/student-schema';
import { getStudent } from '../services/instructor-service';

const NOT_FOUND_STATUS = 404;

// null quando o id não é de um aluno (a API responde 404): a tela mostra "aluno não encontrado".
export function useStudent(studentId: string): UseAsyncResult<Student | null> {
  return useAsync(async (): Promise<Student | null> => {
    try {
      return await getStudent(studentId);
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.statusCode === NOT_FOUND_STATUS) return null;
      throw cause;
    }
  });
}
