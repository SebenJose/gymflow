'use client';

import { useEffect, useState } from 'react';
import type { Instructor } from '../schemas/instructor-schema';
import { listUnitInstructors } from '../services/classes-staff-service';

export type UnitInstructorsResult = {
  // `undefined` enquanto carrega, sem unidade ou se a consulta falhou.
  instructors: readonly Instructor[] | undefined;
  hasFailed: boolean;
  retry: () => void;
  // Instrutor já visto em alguma unidade desta abertura do diálogo.
  findKnown: (instructorId: string) => Instructor | undefined;
};

/**
 * Instrutores da unidade escolhida no formulário de aula, guardados por unidade para trocar de
 * unidade sem nova consulta. Cada abertura do diálogo descarta o que estava guardado, para
 * vínculos mudados pelo admin aparecerem.
 */
export function useUnitInstructors(unitId: string, isDialogOpen: boolean): UnitInstructorsResult {
  const [byUnit, setByUnit] = useState<ReadonlyMap<string, readonly Instructor[]>>(new Map());
  const [failedUnitId, setFailedUnitId] = useState<string | undefined>(undefined);
  const [openedWith, setOpenedWith] = useState(isDialogOpen);
  // Ajuste de estado durante o render (padrão do React para reagir a uma prop), sem efeito extra.
  if (openedWith !== isDialogOpen) {
    setOpenedWith(isDialogOpen);
    if (isDialogOpen) {
      setByUnit(new Map());
      setFailedUnitId(undefined);
    }
  }
  const isLoaded = byUnit.has(unitId);
  const hasFailed = failedUnitId === unitId;

  useEffect(() => {
    if (!isDialogOpen || unitId === '' || isLoaded || hasFailed) return;
    let isCurrent = true;
    listUnitInstructors(unitId).then(
      (instructors) => {
        if (isCurrent) setByUnit((current) => new Map(current).set(unitId, instructors));
      },
      () => {
        if (isCurrent) setFailedUnitId(unitId);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [unitId, isLoaded, hasFailed, isDialogOpen]);

  return {
    instructors: byUnit.get(unitId),
    hasFailed,
    retry: () => setFailedUnitId(undefined),
    findKnown: (instructorId) =>
      [...byUnit.values()].flat().find((instructor) => instructor.id === instructorId),
  };
}
