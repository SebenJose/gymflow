'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import { toast } from '@/stores/toast-store';
import type { Plan } from '../schemas/plan-schema';
import { listAllPlans, updatePlan } from '../services/plans-admin-service';
import { toErrorMessage } from '../utils/error-message';
import { usePlanDeletion, type UsePlanDeletionResult } from './use-plan-deletion';
import { usePlanForm, type UsePlanFormResult } from './use-plan-form';

const TOGGLE_FALLBACK_MESSAGE = 'Não foi possível alterar a situação do plano.';
const TOGGLE_ERROR_TITLE = 'Não foi possível alterar o plano';

// Cada carga leva o número da requisição que a pediu (ordem de envio, não de chegada).
type PlansSnapshot = {
  requestedSeq: number;
  plans: Plan[];
};

// Plano salvo por id. `savedAfterRequest` é o número da última carga pedida até o salvamento:
// só uma carga pedida depois disso (que já reflete o salvamento) pode substituí-lo.
type SavedPlan = {
  plan: Plan;
  savedAfterRequest: number;
};

export type UsePlansAdminResult = {
  plans: Plan[] | undefined;
  error: ApiError | undefined;
  isLoading: boolean;
  reload: () => void;
  togglingIds: ReadonlySet<string>;
  toggleActive: (plan: Plan) => Promise<void>;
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
    return snapshot.plans
      .map((plan) => {
        const saved = savedById.get(plan.id);
        const isOverridden =
          saved !== undefined && saved.savedAfterRequest >= snapshot.requestedSeq;
        return isOverridden ? saved.plan : plan;
      })
      .filter((plan) => !removedIds.has(plan.id));
  }, [snapshot, savedById, removedIds]);

  const toggleActive = async (plan: Plan): Promise<void> => {
    if (togglingRef.current.has(plan.id)) return;
    togglingRef.current.add(plan.id);
    setTogglingIds((previous) => new Set(previous).add(plan.id));
    try {
      const updated = await updatePlan(plan.id, { isActive: !plan.isActive });
      toast.success(
        'Plano atualizado',
        `Plano ${updated.name} ${updated.isActive ? 'ativado' : 'desativado'}.`,
      );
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
    toggleActive,
    form,
    deletion,
  };
}
