'use client';

import { useEffect, useState } from 'react';
import type { Instructor } from '../schemas/instructor-schema';
import { listUnitInstructors } from '../services/classes-staff-service';

/**
 * Instrutores da unidade escolhida no formulário de aula, guardados por unidade para trocar de
 * unidade sem nova consulta. `undefined` enquanto carrega, sem unidade ou se a consulta falhar.
 * Cada abertura do diálogo descarta o que estava guardado: vínculos mudados pelo admin aparecem
 * e uma consulta que falhou é feita de novo.
 */
export function useUnitInstructors(
  unitId: string,
  isDialogOpen: boolean,
): readonly Instructor[] | undefined {
  const [byUnit, setByUnit] = useState<ReadonlyMap<string, readonly Instructor[]>>(new Map());
  const [openedWith, setOpenedWith] = useState(isDialogOpen);
  // Ajuste de estado durante o render (padrão do React para reagir a uma prop), sem efeito extra.
  if (openedWith !== isDialogOpen) {
    setOpenedWith(isDialogOpen);
    if (isDialogOpen) setByUnit(new Map());
  }
  const isLoaded = byUnit.has(unitId);

  useEffect(() => {
    if (!isDialogOpen || unitId === '' || isLoaded) return;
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
  }, [unitId, isLoaded, isDialogOpen]);

  return byUnit.get(unitId);
}
