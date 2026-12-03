'use client';

import { useState } from 'react';
import type { Completion, Session } from '@/features/workouts';
import { getAcademyToday } from '@/lib/academy-time';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type {
  AttendanceHistory,
  AttendanceSummary,
  AttendedClass,
} from '../schemas/attendance-schema';
import {
  DEFAULT_PERIOD_MONTHS,
  getMonthKeys,
  getPeriodRange,
  type DateRange,
  type PeriodMonths,
} from '../utils/period';

export type AttendanceReport = {
  today: string;
  monthKeys: string[];
  summary: AttendanceSummary;
  classes: AttendedClass[];
  completions: Completion[];
  sessions: Session[];
};

// Quem busca os dados (aluno logado ou um aluno visto pelo instrutor) recebe o período já calculado.
export type AttendanceSource = (range: DateRange) => Promise<{
  attendance: AttendanceHistory;
  completions: Completion[];
  sessions: Session[];
}>;

export type UseAttendanceResult = UseAsyncResult<AttendanceReport> & {
  months: PeriodMonths;
  selectPeriod: (months: PeriodMonths) => void;
};

// "Hoje" é o dia da academia, o mesmo usado pela API para gravar as conclusões.
async function loadAttendanceReport(
  source: AttendanceSource,
  months: PeriodMonths,
): Promise<AttendanceReport> {
  const today = getAcademyToday();
  const { attendance, completions, sessions } = await source(getPeriodRange(today, months));
  return {
    today,
    monthKeys: getMonthKeys(today, months),
    summary: attendance.summary,
    classes: attendance.classes,
    completions,
    sessions,
  };
}

export function useAttendanceReport(source: AttendanceSource): UseAttendanceResult {
  const [months, setMonths] = useState<PeriodMonths>(DEFAULT_PERIOD_MONTHS);
  const report = useAsync(() => loadAttendanceReport(source, months));
  const { reload } = report;

  // useAsync não recarrega sozinho ao mudar o período: o novo valor e a nova carga saem no mesmo handler.
  function selectPeriod(next: PeriodMonths): void {
    if (next === months) return;
    setMonths(next);
    reload();
  }

  return { ...report, months, selectPeriod };
}
