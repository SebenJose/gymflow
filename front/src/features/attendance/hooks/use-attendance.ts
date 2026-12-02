'use client';

import { useState } from 'react';
import { listMyCompletions, type Completion } from '@/features/workouts';
import { getAcademyToday } from '@/lib/academy-time';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { AttendanceSummary, AttendedClass } from '../schemas/attendance-schema';
import { getMyAttendance } from '../services/attendance-service';
import {
  DEFAULT_PERIOD_MONTHS,
  getMonthKeys,
  getPeriodRange,
  type PeriodMonths,
} from '../utils/period';

export type AttendanceReport = {
  today: string;
  monthKeys: string[];
  summary: AttendanceSummary;
  classes: AttendedClass[];
  completions: Completion[];
};

export type UseAttendanceResult = UseAsyncResult<AttendanceReport> & {
  months: PeriodMonths;
  selectPeriod: (months: PeriodMonths) => void;
};

// "Hoje" é o dia da academia, o mesmo usado pela API para gravar as conclusões.
async function loadAttendanceReport(months: PeriodMonths): Promise<AttendanceReport> {
  const today = getAcademyToday();
  const range = getPeriodRange(today, months);
  const [attendance, completions] = await Promise.all([
    getMyAttendance(range),
    listMyCompletions(range),
  ]);
  return {
    today,
    monthKeys: getMonthKeys(today, months),
    summary: attendance.summary,
    classes: attendance.classes,
    completions,
  };
}

export function useAttendance(): UseAttendanceResult {
  const [months, setMonths] = useState<PeriodMonths>(DEFAULT_PERIOD_MONTHS);
  const report = useAsync(() => loadAttendanceReport(months));
  const { reload } = report;

  // useAsync não recarrega sozinho ao mudar o período: o novo valor e a nova carga saem no mesmo handler.
  function selectPeriod(next: PeriodMonths): void {
    if (next === months) return;
    setMonths(next);
    reload();
  }

  return { ...report, months, selectPeriod };
}
