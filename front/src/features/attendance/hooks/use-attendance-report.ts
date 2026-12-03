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
  LONGEST_PERIOD_MONTHS,
  getPeriodRange,
  type DateRange,
  type PeriodMonths,
} from '../utils/period';

// Sempre os últimos 6 meses: os números do mês comparam com o anterior e o recorde de sequência
// olha para trás. O período escolhido só recorta o gráfico e as atividades, sem nova carga.
export type AttendanceReport = {
  today: string;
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
async function loadAttendanceReport(source: AttendanceSource): Promise<AttendanceReport> {
  const today = getAcademyToday();
  const range = getPeriodRange(today, LONGEST_PERIOD_MONTHS);
  const { attendance, completions, sessions } = await source(range);
  return {
    today,
    summary: attendance.summary,
    classes: attendance.classes,
    completions,
    sessions,
  };
}

export function useAttendanceReport(source: AttendanceSource): UseAttendanceResult {
  const [months, setMonths] = useState<PeriodMonths>(DEFAULT_PERIOD_MONTHS);
  const report = useAsync(() => loadAttendanceReport(source));
  return { ...report, months, selectPeriod: setMonths };
}
