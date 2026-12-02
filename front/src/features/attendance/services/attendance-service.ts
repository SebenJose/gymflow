import { api } from '@/lib/api-client';
import { attendanceHistorySchema, type AttendanceHistory } from '../schemas/attendance-schema';
import type { DateRange } from '../utils/period';

const MY_ATTENDANCE_PATH = '/attendance/me';
const STUDENT_ATTENDANCE_PATH = '/attendance';

// A API filtra o dia de início das aulas (fuso da academia) e só devolve aulas já iniciadas.
export function getMyAttendance(range: DateRange): Promise<AttendanceHistory> {
  return api.get(MY_ATTENDANCE_PATH, attendanceHistorySchema, range);
}

// Instrutor e admin: frequência de um aluno, com o mesmo filtro de datas do aluno.
export function getStudentAttendance(
  studentId: string,
  range: DateRange,
): Promise<AttendanceHistory> {
  return api.get(STUDENT_ATTENDANCE_PATH, attendanceHistorySchema, { studentId, ...range });
}
