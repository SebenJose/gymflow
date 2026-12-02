'use client';

import { listStudentCompletions, listStudentSessions } from '@/features/workouts';
import { getStudentAttendance } from '../services/attendance-service';
import {
  useAttendanceReport,
  type AttendanceSource,
  type UseAttendanceResult,
} from './use-attendance-report';

// Instrutor e admin: mesma tela do aluno, dados de outro aluno.
export function useStudentAttendance(studentId: string): UseAttendanceResult {
  const loadStudentActivity: AttendanceSource = async (range) => {
    const [attendance, completions, sessions] = await Promise.all([
      getStudentAttendance(studentId, range),
      listStudentCompletions(studentId, range),
      listStudentSessions(studentId, range),
    ]);
    return { attendance, completions, sessions };
  };
  return useAttendanceReport(loadStudentActivity);
}
