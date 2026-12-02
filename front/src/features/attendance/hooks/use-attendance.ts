'use client';

import { listMyCompletions } from '@/features/workouts';
import { getMyAttendance } from '../services/attendance-service';
import {
  useAttendanceReport,
  type AttendanceSource,
  type UseAttendanceResult,
} from './use-attendance-report';

const loadMyActivity: AttendanceSource = async (range) => {
  const [attendance, completions] = await Promise.all([
    getMyAttendance(range),
    listMyCompletions(range),
  ]);
  return { attendance, completions };
};

export function useAttendance(): UseAttendanceResult {
  return useAttendanceReport(loadMyActivity);
}
