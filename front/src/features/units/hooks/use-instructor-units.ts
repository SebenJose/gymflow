'use client';

import { useMemo, useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import type { Unit } from '../schemas/unit-schema';
import { setInstructorUnits } from '../services/units-service';
import { toggledSelection, unitCountLabel } from '../utils/instructor-unit-choices';
import { useInstructorUnitChoices } from './use-instructor-unit-choices';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar as unidades. Tente novamente.';

export type InstructorRef = {
  id: string;
  name: string;
};

export type UseInstructorUnitsResult = {
  // Mantido após fechar, para o nome não sumir do diálogo durante a animação de saída.
  instructor: InstructorRef | undefined;
  isOpen: boolean;
  // undefined enquanto carrega.
  units: Unit[] | undefined;
  loadError: string | undefined;
  selectedIds: ReadonlySet<string>;
  isSaving: boolean;
  saveError: string | undefined;
  open: (instructor: InstructorRef) => void;
  close: () => void;
  retry: () => void;
  toggle: (unitId: string) => void;
  save: () => Promise<void>;
};

// Unidades em que um instrutor atua: carrega as opções ao abrir e grava a lista inteira (PUT).
export function useInstructorUnits(): UseInstructorUnitsResult {
  const [instructor, setInstructor] = useState<InstructorRef | undefined>(undefined);
  const [isOpen, setIsOpen] = useState(false);
  // Unidades trocadas pelo admin em relação ao vínculo carregado; zera a cada abertura.
  const [toggledIds, setToggledIds] = useState<ReadonlySet<string>>(() => new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo clique antes do render não dispara outro PUT.
  const isInFlight = useRef(false);
  const { choices, error, retry } = useInstructorUnitChoices(isOpen ? instructor?.id : undefined);

  const selectedIds = useMemo(
    () => toggledSelection(choices?.linkedIds ?? new Set(), toggledIds),
    [choices, toggledIds],
  );

  // Durante o PUT o diálogo continua preso ao instrutor que está sendo salvo.
  const open = (next: InstructorRef): void => {
    if (isInFlight.current) return;
    setToggledIds(new Set());
    setSaveError(undefined);
    setInstructor(next);
    setIsOpen(true);
  };

  const close = (): void => {
    if (!isInFlight.current) setIsOpen(false);
  };

  const toggle = (unitId: string): void => {
    setToggledIds((previous) => toggledSelection(previous, new Set([unitId])));
  };

  const save = async (): Promise<void> => {
    if (instructor === undefined || choices === undefined || isInFlight.current) return;
    isInFlight.current = true;
    setIsSaving(true);
    setSaveError(undefined);
    try {
      const saved = await setInstructorUnits(instructor.id, [...selectedIds]);
      toast.success('Unidades salvas', `${instructor.name}: ${unitCountLabel(saved.length)}.`);
      setIsOpen(false);
    } catch (cause: unknown) {
      setSaveError(toErrorMessage(cause, SAVE_FALLBACK_MESSAGE));
    } finally {
      isInFlight.current = false;
      setIsSaving(false);
    }
  };

  return {
    instructor,
    isOpen,
    units: choices?.units,
    loadError: error,
    selectedIds,
    isSaving,
    saveError,
    open,
    close,
    retry,
    toggle,
    save,
  };
}
