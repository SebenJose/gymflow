'use client';

import type { ReactElement } from 'react';
import { useStudentAttendance } from '../hooks/use-student-attendance';
import { AttendanceReportView } from './attendance-report-view';
import { PeriodSelect } from './period-select';

type StudentAttendanceSectionProps = {
  studentId: string;
};

// Seção "Frequência e treinos" da tela do instrutor: frequência e treinos de um aluno.
export function StudentAttendanceSection({
  studentId,
}: StudentAttendanceSectionProps): ReactElement {
  const attendance = useStudentAttendance(studentId);

  return (
    <section aria-labelledby="student-attendance-title" className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2
          id="student-attendance-title"
          className="text-xl font-semibold tracking-[-0.5px] text-foreground"
        >
          Frequência e treinos
        </h2>
        <PeriodSelect value={attendance.months} onChange={attendance.selectPeriod} />
      </header>
      <AttendanceReportView
        report={attendance}
        errorMessage="Não foi possível carregar a frequência do aluno"
      />
    </section>
  );
}
