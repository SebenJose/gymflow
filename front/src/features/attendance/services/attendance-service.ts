import { api } from '@/lib/api-client';
import { attendanceHistorySchema, type AttendanceHistory } from '../schemas/attendance-schema';
import type { DateRange } from '../utils/period';

const MY_ATTENDANCE_PATH = '/attendance/me';

// A API filtra o dia de início das aulas (fuso da academia) e só devolve aulas já iniciadas.
export function getMyAttendance(range: DateRange): Promise<AttendanceHistory> {
  return api.get(MY_ATTENDANCE_PATH, attendanceHistorySchema, range);
}
