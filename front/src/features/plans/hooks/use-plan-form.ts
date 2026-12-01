'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { toast } from '@/stores/toast-store';
import {
  PLAN_FORM_DEFAULT_VALUES,
  planFormSchema,
  type PlanFormValues,
} from '../schemas/plan-form-schema';
import type { Plan } from '../schemas/plan-schema';
import { createPlan, updatePlan } from '../services/plans-admin-service';
import { toErrorMessage } from '../utils/error-message';
import { planToFormValues, toPlanPayload } from '../utils/plan-form-values';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar o plano. Tente novamente.';
const CREATED_TITLE = 'Plano criado';
const UPDATED_TITLE = 'Plano atualizado';
const SAVE_ERROR_TITLE = 'Não foi possível salvar o plano';

export type UsePlanFormResult = {
  form: UseFormReturn<PlanFormValues>;
  isOpen: boolean;
  isEditing: boolean;
  isSaving: boolean;
  saveError: string | undefined;
  openCreate: () => void;
  openEdit: (plan: Plan) => void;
  close: () => void;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
};

// `onSaved` recebe o plano que a API devolveu, para a lista mostrar o valor salvo sem esperar a recarga.
export function usePlanForm(onSaved: (plan: Plan) => void): UsePlanFormResult {
  const form = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: PLAN_FORM_DEFAULT_VALUES,
  });
  const [isOpen, setIsOpen] = useState(false);
  // Plano em edição; undefined quando o diálogo está criando um novo.
  const [editingPlan, setEditingPlan] = useState<Plan | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo envio antes do render não cria/edita duas vezes e não permite fechar.
  const isInFlight = useRef(false);

  const openCreate = (): void => {
    form.reset(PLAN_FORM_DEFAULT_VALUES);
    setEditingPlan(undefined);
    setSaveError(undefined);
    setIsOpen(true);
  };

  const openEdit = (plan: Plan): void => {
    form.reset(planToFormValues(plan));
    setEditingPlan(plan);
    setSaveError(undefined);
    setIsOpen(true);
  };

  // Durante o envio o diálogo não fecha: a resposta chegaria em um formulário já descartado.
  const close = (): void => {
    if (isInFlight.current) return;
    setIsOpen(false);
  };

  const save = async (values: PlanFormValues): Promise<void> => {
    const payload = toPlanPayload(values);
    if (payload === undefined) return;
    setIsSaving(true);
    setSaveError(undefined);
    try {
      if (editingPlan === undefined) {
        const created = await createPlan(payload);
        toast.success(CREATED_TITLE, `Plano ${created.name} cadastrado.`);
        onSaved(created);
      } else {
        const updated = await updatePlan(editingPlan.id, payload);
        toast.success(UPDATED_TITLE, `Plano ${updated.name} salvo.`);
        onSaved(updated);
      }
      setIsOpen(false);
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
    isEditing: editingPlan !== undefined,
    isSaving,
    saveError,
    openCreate,
    openEdit,
    close,
    submit,
  };
}
