'use client';

import { useCallback, useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import type { DateRange } from '../lib/week';
import { addDays, toLocalDayKey } from '../lib/week';
import type { GymClass } from '../schemas/class-schema';
import type { Instructor } from '../schemas/instructor-schema';
import { listClasses } from '../services/classes-service';
import { listInstructors } from '../services/classes-staff-service';
import { useClassDeletion, type UseClassDeletionResult } from './use-class-deletion';
import { useClassForm, type UseClassFormResult } from './use-class-form';

// Janela da gestão: de hoje para frente, para a tabela não crescer com o histórico.
const LIST_RANGE_DAYS = 30;

function buildListRange(): DateRange {
  const from = toLocalDayKey(new Date().toISOString());
  return { from, to: addDays(from, LIST_RANGE_DAYS) };
}

export type UseClassesStaffResult = {
  classes: GymClass[] | undefined;
  error: ApiError | undefined;
  reload: () => void;
  instructors: readonly Instructor[];
  form: UseClassFormResult;
  deletion: UseClassDeletionResult;
  rosterTarget: GymClass | undefined;
  openRoster: (gymClass: GymClass) => void;
  closeRoster: () => void;
};

// Compõe a lista, os instrutores, o formulário, a exclusão e a aula aberta no roster da tela de aulas da equipe.
export function useClassesStaff(): UseClassesStaffResult {
  const [range] = useState<DateRange>(buildListRange);
  const loadClasses = useCallback(() => listClasses(range), [range]);
  const list = useAsync(loadClasses);
  const instructors = useAsync(listInstructors);
  const form = useClassForm(list.reload);
  const deletion = useClassDeletion(list.reload);
  const [rosterTarget, setRosterTarget] = useState<GymClass | undefined>(undefined);

  return {
    classes: list.data,
    error: list.error,
    reload: list.reload,
    instructors: instructors.data ?? [],
    form,
    deletion,
    rosterTarget,
    openRoster: setRosterTarget,
    closeRoster: () => setRosterTarget(undefined),
  };
}
