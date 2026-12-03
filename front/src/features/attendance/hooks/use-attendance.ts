'use client';

import { listMyCompletions, listMySessions } from '@/features/workouts';
import { getMyAttendance } from '../services/attendance-service';
import {
  useAttendanceReport,
  type AttendanceSource,
  type UseAttendanceResult,
} from './use-attendance-report';

const loadMyActivity: AttendanceSource = async (range) => {
  const [attendance, completions, sessions] = await Promise.all([
    getMyAttendance(range),
    listMyCompletions(range),
    listMySessions(range),
  ]);
  return { attendance, completions, sessions };
};

export function useAttendance(): UseAttendanceResult {
  return useAttendanceReport(loadMyActivity);
}
