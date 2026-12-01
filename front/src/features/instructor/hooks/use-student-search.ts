'use client';

import { useMemo, useState } from 'react';
import { filterStudentRows, type StudentRow } from '../utils/student-rows';

export type UseStudentSearchResult = {
  query: string;
  setQuery: (query: string) => void;
  // undefined enquanto as linhas não chegaram.
  results: StudentRow[] | undefined;
};

export function useStudentSearch(rows: readonly StudentRow[] | undefined): UseStudentSearchResult {
  const [query, setQuery] = useState('');
  const results = useMemo(
    () => (rows === undefined ? undefined : filterStudentRows(rows, query)),
    [rows, query],
  );
  return { query, setQuery, results };
}
