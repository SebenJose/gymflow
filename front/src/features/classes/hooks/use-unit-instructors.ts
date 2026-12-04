'use client';

import { useEffect, useState } from 'react';
import type { Instructor } from '../schemas/instructor-schema';
import { listUnitInstructors } from '../services/classes-staff-service';

/**
 * Instrutores da unidade escolhida no formulário de aula, guardados por unidade para trocar de
 * unidade sem nova consulta. `undefined` enquanto carrega, sem unidade ou se a consulta falhar.
 */
export function useUnitInstructors(unitId: string): readonly Instructor[] | undefined {
  const [byUnit, setByUnit] = useState<ReadonlyMap<string, readonly Instructor[]>>(new Map());
  const isLoaded = byUnit.has(unitId);

  useEffect(() => {
    if (unitId === '' || isLoaded) return;
    let isCurrent = true;
    listUnitInstructors(unitId).then(
      (instructors) => {
        if (isCurrent) setByUnit((current) => new Map(current).set(unitId, instructors));
      },
      // Sem a lista, o select fica só com "Sem instrutor" e o instrutor atual da aula.
      () => undefined,
    );
    return () => {
      isCurrent = false;
    };
  }, [unitId, isLoaded]);

  return byUnit.get(unitId);
}
