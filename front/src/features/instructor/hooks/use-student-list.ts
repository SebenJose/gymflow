'use client';

import { useMemo, useState } from 'react';
import { getAcademyToday } from '@/lib/academy-time';
import { downloadTextFile } from '@/lib/download';
import type { Student } from '../schemas/student-schema';
import { paginate, type Page } from '../utils/pagination';
import {
  countByFilter,
  matchesFilter,
  matchesQuery,
  type StudentFilter,
} from '../utils/student-filters';
import { toStudentsCsv } from '../utils/students-csv';

export const STUDENTS_PAGE_SIZE = 10;
const CSV_MIME_TYPE = 'text/csv;charset=utf-8';

export type UseStudentListResult = {
  today: string;
  query: string;
  setQuery: (query: string) => void;
  filter: StudentFilter;
  setFilter: (filter: StudentFilter) => void;
  counts: Record<StudentFilter, number>;
  page: Page<Student>;
  setPage: (page: number) => void;
  exportCsv: () => void;
};

// Busca, filtro e página da lista de alunos. Mudar a busca ou o filtro volta à primeira página.
export function useStudentList(students: readonly Student[]): UseStudentListResult {
  const [today] = useState(getAcademyToday);
  const [query, setQueryState] = useState('');
  const [filter, setFilterState] = useState<StudentFilter>('all');
  const [pageNumber, setPage] = useState(1);

  const counts = useMemo(() => countByFilter(students, today), [students, today]);
  const visible = useMemo(
    () =>
      students.filter(
        (student) => matchesFilter(student, filter, today) && matchesQuery(student, query),
      ),
    [students, filter, query, today],
  );

  const setQuery = (next: string): void => {
    setQueryState(next);
    setPage(1);
  };
  const setFilter = (next: StudentFilter): void => {
    setFilterState(next);
    setPage(1);
  };
  const exportCsv = (): void => {
    downloadTextFile(`alunos-${today}.csv`, toStudentsCsv(visible, today), CSV_MIME_TYPE);
  };

  return {
    today,
    query,
    setQuery,
    filter,
    setFilter,
    counts,
    page: paginate(visible, pageNumber, STUDENTS_PAGE_SIZE),
    setPage,
    exportCsv,
  };
}
