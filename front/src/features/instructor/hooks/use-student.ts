'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Student } from '../schemas/student-schema';
import { listStudents } from '../services/instructor-service';

// A API não tem GET de aluno por id: busca na lista de alunos. Retorna null se o id não é de um aluno.
export function useStudent(studentId: string): UseAsyncResult<Student | null> {
  return useAsync(async (): Promise<Student | null> => {
    const students = await listStudents();
    return students.find((student) => student.id === studentId) ?? null;
  });
}
