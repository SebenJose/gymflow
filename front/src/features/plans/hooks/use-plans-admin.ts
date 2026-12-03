'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';
import { toErrorMessage } from '@/lib/error-message';
import { useAsync } from '@/lib/use-async';
import { toast } from '@/stores/toast-store';
import type { Plan } from '../schemas/plan-schema';
import { listAllPlans, updatePlan } from '../services/plans-admin-service';
import { statusToggle } from '../utils/plan-status';
import { mergeSavedPlans, type PlansSnapshot, type SavedPlan } from '../utils/merge-saved-plans';
import { usePlanDeletion, type UsePlanDeletionResult } from './use-plan-deletion';
import { usePlanForm, type UsePlanFormResult } from './use-plan-form';

const TOGGLE_FALLBACK_MESSAGE = 'Não foi possível alterar a situação do plano.';
const TOGGLE_ERROR_TITLE = 'Não foi possível alterar o plano';

export type UsePlansAdminResult = {
  plans: Plan[] | undefined;
  error: ApiError | undefined;
  isLoading: boolean;
  reload: () => void;
  togglingIds: ReadonlySet<string>;
  toggleStatus: (plan: Plan) => Promise<void>;
  form: UsePlanFormResult;
  deletion: UsePlanDeletionResult;
};

// Compõe lista, situação ativa/inativa, formulário e exclusão da tela de planos do admin.
export function usePlansAdmin(onDeleted: (planId: string) => void): UsePlansAdminResult {
  const requestCount = useRef(0);
  const loadPlans = useCallback(async (): Promise<PlansSnapshot> => {
    requestCount.current += 1;
    const requestedSeq = requestCount.current;
    const plans = await listAllPlans();
    return { requestedSeq, plans };
  }, []);
  const list = useAsync(loadPlans);
  const snapshot = list.data;

  // Ids excluídos ficam fora da lista na hora: uma recarga que ainda traga o plano não o faz reaparecer.
  const [removedIds, setRemovedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [savedById, setSavedById] = useState<ReadonlyMap<string, SavedPlan>>(() => new Map());
  const [togglingIds, setTogglingIds] = useState<ReadonlySet<string>>(() => new Set());
  const togglingRef = useRef(new Set<string>());

  // Mostra o valor que a API acabou de devolver. Não depende da lista do render anterior: só do contador de cargas.
  const applySaved = (saved: Plan): void => {
    const savedAfterRequest = requestCount.current;
    setSavedById((previous) => new Map(previous).set(saved.id, { plan: saved, savedAfterRequest }));
  };

  const handleSaved = (saved: Plan): void => {
    applySaved(saved);
    list.reload();
  };
  const form = usePlanForm(handleSaved);

  const handleDeleted = (planId: string): void => {
    setRemovedIds((previous) => new Set(previous).add(planId));
    list.reload();
    onDeleted(planId);
  };
  const deletion = usePlanDeletion(handleDeleted);

  const plans = useMemo(() => {
    if (snapshot === undefined) return undefined;
    return mergeSavedPlans(snapshot, savedById, removedIds);
  }, [snapshot, savedById, removedIds]);

  // Enquanto o diálogo do plano salva, o switch não grava de novo: duas gravações em voo sobre o mesmo plano
  // chegariam fora de ordem. Pelo mesmo motivo o botão Editar fica desabilitado durante a alternância.
  const toggleStatus = async (plan: Plan): Promise<void> => {
    if (form.isSaving || togglingRef.current.has(plan.id)) return;
    togglingRef.current.add(plan.id);
    setTogglingIds((previous) => new Set(previous).add(plan.id));
    try {
      const toggle = statusToggle(plan);
      const updated = await updatePlan(plan.id, { status: toggle.next });
      toast.success('Plano atualizado', `Plano ${updated.name} ${toggle.done}.`);
      applySaved(updated);
      list.reload();
    } catch (cause: unknown) {
      toast.error(TOGGLE_ERROR_TITLE, toErrorMessage(cause, TOGGLE_FALLBACK_MESSAGE));
    } finally {
      togglingRef.current.delete(plan.id);
      setTogglingIds((previous) => {
        const next = new Set(previous);
        next.delete(plan.id);
        return next;
      });
    }
  };

  return {
    plans,
    error: list.error,
    isLoading: list.isLoading,
    reload: list.reload,
    togglingIds,
    toggleStatus,
    form,
    deletion,
  };
}
