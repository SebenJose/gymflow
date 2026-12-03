'use client';

import { useState } from 'react';
import { useAsync } from '@/lib/use-async';
import { useSessionStore } from '@/stores/session-store';
import type { GymClass } from '../schemas/class-schema';
import type { Instructor } from '../schemas/instructor-schema';
import type { UnitOption } from '../schemas/unit-schema';
import { listInstructors, listMyUnits, listUnits } from '../services/classes-staff-service';
import { useClassDeletion, type UseClassDeletionResult } from './use-class-deletion';
import { useClassForm, type UseClassFormResult } from './use-class-form';
import { ALL_UNITS, useStaffWeek, type UseStaffWeekResult } from './use-staff-week';

export type UseClassesStaffResult = {
  week: UseStaffWeekResult;
  instructors: readonly Instructor[];
  // Admin escolhe entre todas as unidades ativas; o instrutor, entre as unidades em que atua.
  units: readonly UnitOption[];
  form: UseClassFormResult;
  deletion: UseClassDeletionResult;
  rosterTarget: GymClass | undefined;
  openCreate: () => void;
  openRoster: (gymClass: GymClass) => void;
  closeRoster: () => void;
};

// Compõe a semana, as opções do formulário, o formulário, a exclusão e a aula aberta no roster.
export function useClassesStaff(): UseClassesStaffResult {
  const isInstructor = useSessionStore((state) => state.user?.role === 'instructor');
  const week = useStaffWeek();
  const instructors = useAsync(listInstructors);
  const units = useAsync(isInstructor ? listMyUnits : listUnits);
  const form = useClassForm(week.reload);
  const deletion = useClassDeletion(week.reload);
  const [rosterTarget, setRosterTarget] = useState<GymClass | undefined>(undefined);
  const unitOptions = units.data ?? [];

  // A aula nova já vem na unidade filtrada; sem filtro, na primeira da lista (a padrão).
  const openCreate = (): void => {
    const unitId = week.unitId === ALL_UNITS ? unitOptions[0]?.id : week.unitId;
    form.openCreate({ unitId: unitId ?? '' });
  };

  return {
    week,
    instructors: instructors.data ?? [],
    units: unitOptions,
    form,
    deletion,
    rosterTarget,
    openCreate,
    openRoster: setRosterTarget,
    closeRoster: () => setRosterTarget(undefined),
  };
}
