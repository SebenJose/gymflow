'use client';

import { useCallback, useEffect, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import type { Unit } from '../schemas/unit-schema';
import { listAllUnits, listInstructorUnits } from '../services/units-service';
import { instructorUnitChoices } from '../utils/instructor-unit-choices';

const LOAD_FALLBACK_MESSAGE = 'Não foi possível carregar as unidades.';

export type InstructorUnitChoices = {
  units: Unit[];
  // Unidades em que o instrutor já atua.
  linkedIds: ReadonlySet<string>;
};

type LoadState = {
  // Instrutor a que a carga se refere: a de outro instrutor não aparece enquanto a nova chega.
  instructorId: string;
  choices: InstructorUnitChoices | undefined;
  error: string | undefined;
};

export type UseInstructorUnitChoicesResult = {
  // undefined enquanto carrega.
  choices: InstructorUnitChoices | undefined;
  error: string | undefined;
  retry: () => void;
};

async function loadChoices(instructorId: string): Promise<InstructorUnitChoices> {
  const [all, linked] = await Promise.all([listAllUnits(), listInstructorUnits(instructorId)]);
  const linkedIds = new Set(linked.map(({ id }) => id));
  return { units: instructorUnitChoices(all, linkedIds), linkedIds };
}

// Carrega as opções sempre que um instrutor é informado (diálogo aberto) ou em `retry()`.
export function useInstructorUnitChoices(
  instructorId: string | undefined,
): UseInstructorUnitChoicesResult {
  const [state, setState] = useState<LoadState | undefined>(undefined);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (instructorId === undefined) return;
    let isCurrent = true;
    loadChoices(instructorId).then(
      (choices) => {
        if (isCurrent) setState({ instructorId, choices, error: undefined });
      },
      (cause: unknown) => {
        if (!isCurrent) return;
        const error = toErrorMessage(cause, LOAD_FALLBACK_MESSAGE);
        setState({ instructorId, choices: undefined, error });
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [instructorId, version]);

  const retry = useCallback((): void => {
    setState(undefined);
    setVersion((current) => current + 1);
  }, []);

  const isCurrentState = state !== undefined && state.instructorId === instructorId;
  return {
    choices: isCurrentState ? state.choices : undefined,
    error: isCurrentState ? state.error : undefined,
    retry,
  };
}
