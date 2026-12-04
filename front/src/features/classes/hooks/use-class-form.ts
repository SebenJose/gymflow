'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import type { GymClass } from '../schemas/class-schema';
import {
  CLASS_FORM_DEFAULT_VALUES,
  classFormSchema,
  type ClassFormValues,
} from '../schemas/class-form-schema';
import { parseLocalDateTime } from '../utils/class-datetime';
import { classToFormValues, toClassChanges, toClassPayload } from '../utils/class-form-values';
import { createClass, updateClass } from '../services/classes-staff-service';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar a aula. Tente novamente.';
const CREATED_TITLE = 'Aula criada';
const UPDATED_TITLE = 'Aula atualizada';
const STARTED_MESSAGE = 'Esta aula começou enquanto você editava e não pode mais ser alterada.';
const SAVE_ERROR_TITLE = 'Não foi possível salvar a aula';

export type UseClassFormResult = {
  form: UseFormReturn<ClassFormValues>;
  isOpen: boolean;
  isEditing: boolean;
  isSaving: boolean;
  // Aula que já começou: a API só aceita horário futuro, então ela abre só para consulta.
  isReadOnly: boolean;
  saveError: string | undefined;
  // Aula em edição, para o diálogo oferecer o instrutor atual mesmo fora da lista.
  editingClass: GymClass | undefined;
  // `defaults` pré-preenche a aula nova (ex.: a unidade filtrada na grade).
  openCreate: (defaults?: Partial<ClassFormValues>) => void;
  openEdit: (gymClass: GymClass) => void;
  close: () => void;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
};

function hasStarted(gymClass: GymClass): boolean {
  return Date.parse(gymClass.startsAt) <= Date.now();
}

// `onSaved` recarrega a lista depois de cada criação ou edição salva.
export function useClassForm(onSaved: () => void): UseClassFormResult {
  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classFormSchema),
    defaultValues: CLASS_FORM_DEFAULT_VALUES,
  });
  const [isOpen, setIsOpen] = useState(false);
  // Aula em edição; undefined quando o diálogo está criando uma nova.
  const [editingClass, setEditingClass] = useState<GymClass | undefined>(undefined);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo envio antes do render não cria/edita duas vezes e não permite fechar.
  const isInFlight = useRef(false);

  // Aula que já começou abre só para leitura: a API só aceita horário futuro.
  const open = (values: ClassFormValues, gymClass?: GymClass): void => {
    form.reset(values);
    setEditingClass(gymClass);
    setIsReadOnly(gymClass !== undefined && hasStarted(gymClass));
    setSaveError(undefined);
    setIsOpen(true);
  };
  const openCreate = (defaults: Partial<ClassFormValues> = {}): void =>
    open({ ...CLASS_FORM_DEFAULT_VALUES, ...defaults });
  const openEdit = (gymClass: GymClass): void => open(classToFormValues(gymClass), gymClass);

  // Durante o envio o diálogo não fecha: a resposta chegaria em um formulário já descartado.
  const close = (): void => {
    if (isInFlight.current) return;
    setIsOpen(false);
  };

  const save = async (values: ClassFormValues): Promise<void> => {
    const startsAt = parseLocalDateTime(values.date, values.time);
    if (startsAt === undefined) return;
    setIsSaving(true);
    setSaveError(undefined);
    try {
      if (editingClass === undefined) {
        const created = await createClass(toClassPayload(values, startsAt));
        toast.success(CREATED_TITLE, `Aula ${created.name} cadastrada.`);
      } else {
        const changes = toClassChanges(values, startsAt, editingClass);
        const updated = await updateClass(editingClass.id, changes);
        toast.success(UPDATED_TITLE, `Aula ${updated.name} salva.`);
      }
      setIsOpen(false);
      onSaved();
    } catch (cause: unknown) {
      const message = toErrorMessage(cause, SAVE_FALLBACK_MESSAGE);
      setSaveError(message);
      toast.error(SAVE_ERROR_TITLE, message);
    } finally {
      setIsSaving(false);
    }
  };

  const submit = (event?: BaseSyntheticEvent): Promise<void> => {
    event?.preventDefault();
    if (isInFlight.current || isReadOnly) return Promise.resolve();
    // A aula pode ter começado com o diálogo aberto.
    if (editingClass !== undefined && hasStarted(editingClass)) {
      setIsReadOnly(true);
      setSaveError(STARTED_MESSAGE);
      return Promise.resolve();
    }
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
    isEditing: editingClass !== undefined,
    isSaving,
    isReadOnly,
    saveError,
    editingClass,
    openCreate,
    openEdit,
    close,
    submit,
  };
}
