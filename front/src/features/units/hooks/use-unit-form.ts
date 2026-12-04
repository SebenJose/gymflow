'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import {
  UNIT_FORM_DEFAULT_VALUES,
  unitFormSchema,
  type UnitFormValues,
} from '../schemas/unit-form-schema';
import type { Unit } from '../schemas/unit-schema';
import { createUnit, updateUnit } from '../services/units-service';
import {
  toCreateUnitPayload,
  toUpdateUnitPayload,
  unitToFormValues,
} from '../utils/unit-form-values';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar a unidade. Tente novamente.';

export type UseUnitFormResult = {
  form: UseFormReturn<UnitFormValues>;
  isOpen: boolean;
  // Unidade em edição; undefined quando o painel cria uma unidade nova.
  editingUnit: Unit | undefined;
  isSaving: boolean;
  saveError: string | undefined;
  openCreate: () => void;
  openEdit: (unit: Unit) => void;
  close: () => void;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
};

// `onSaved` recarrega a lista: marcar uma padrão desmarca a anterior, então a lista toda pode mudar.
export function useUnitForm(onSaved: () => void): UseUnitFormResult {
  const form = useForm<UnitFormValues>({
    resolver: zodResolver(unitFormSchema),
    defaultValues: UNIT_FORM_DEFAULT_VALUES,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo envio antes do render não cria/edita duas vezes e não permite fechar.
  const isInFlight = useRef(false);

  const open = (unit: Unit | undefined): void => {
    form.reset(unit === undefined ? UNIT_FORM_DEFAULT_VALUES : unitToFormValues(unit));
    setEditingUnit(unit);
    setSaveError(undefined);
    setIsOpen(true);
  };

  // Durante o envio o painel não fecha: a resposta chegaria em um formulário já descartado.
  const close = (): void => {
    if (isInFlight.current) return;
    setIsOpen(false);
  };

  const save = async (values: UnitFormValues): Promise<void> => {
    setIsSaving(true);
    setSaveError(undefined);
    try {
      const saved =
        editingUnit === undefined
          ? await createUnit(toCreateUnitPayload(values))
          : await updateUnit(editingUnit.id, toUpdateUnitPayload(values, editingUnit));
      toast.success(
        editingUnit === undefined ? 'Unidade criada' : 'Unidade atualizada',
        `Unidade ${saved.name} salva.`,
      );
      setIsOpen(false);
      onSaved();
    } catch (cause: unknown) {
      // O painel continua aberto e mostra o erro (ex.: 409 de nome repetido), sem toast duplicado.
      setSaveError(toErrorMessage(cause, SAVE_FALLBACK_MESSAGE));
    } finally {
      setIsSaving(false);
    }
  };

  const submit = (event?: BaseSyntheticEvent): Promise<void> => {
    event?.preventDefault();
    if (isInFlight.current) return Promise.resolve();
    isInFlight.current = true;
    return form
      .handleSubmit(save)()
      .finally(() => {
        isInFlight.current = false;
      });
  };

  return {
    form,
    isOpen,
    editingUnit,
    isSaving,
    saveError,
    openCreate: () => open(undefined),
    openEdit: open,
    close,
    submit,
  };
}
