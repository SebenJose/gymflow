'use client';

import { useMemo } from 'react';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Student } from '../schemas/student-schema';
import { listAllWorkouts, listStudents } from '../services/instructor-service';
import { buildStudentRows, type StudentRow } from '../utils/student-rows';

export type UseStudentsResult = {
  // undefined enquanto alguma das duas listas não chegou: a contagem de fichas nunca aparece como zero falso.
  rows: StudentRow[] | undefined;
  error: UseAsyncResult<Student[]>['error'];
  reload: () => void;
};

export function useStudents(): UseStudentsResult {
  const students = useAsync(listStudents);
  const workouts = useAsync(listAllWorkouts);
  const studentList = students.data;
  const workoutList = workouts.data;

  const rows = useMemo(
    () =>
      studentList !== undefined && workoutList !== undefined
        ? buildStudentRows(studentList, workoutList)
        : undefined,
    [studentList, workoutList],
  );

  const reload = (): void => {
    students.reload();
    workouts.reload();
  };

  return { rows, error: students.error ?? workouts.error, reload };
}
