'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import type { Plan } from '../schemas/plan-schema';
import { listAllPlans, listSubscriberCounts } from '../services/plans-admin-service';
import { mergeSavedPlans, type PlansSnapshot, type SavedPlan } from '../utils/merge-saved-plans';
import { toSubscriberCounts } from '../utils/plan-subscribers';
import { usePlanDeletion, type UsePlanDeletionResult } from './use-plan-deletion';
import { usePlanForm, type UsePlanFormResult } from './use-plan-form';

export type UsePlansAdminResult = {
  plans: Plan[] | undefined;
  // Matrículas ativas por plano; undefined enquanto carrega ou se falhar (a tabela mostra "—").
  subscriberCounts: ReadonlyMap<string, number> | undefined;
  error: ApiError | undefined;
  isLoading: boolean;
  reload: () => void;
  form: UsePlanFormResult;
  deletion: UsePlanDeletionResult;
};

// Compõe lista, contagem de assinantes, formulário e exclusão da tela de planos do admin.
export function usePlansAdmin(onDeleted: (planId: string) => void): UsePlansAdminResult {
  const requestCount = useRef(0);
  const loadPlans = useCallback(async (): Promise<PlansSnapshot> => {
    requestCount.current += 1;
    const requestedSeq = requestCount.current;
    const plans = await listAllPlans();
    return { requestedSeq, plans };
  }, []);
  const list = useAsync(loadPlans);
  const counts = useAsync(listSubscriberCounts);
  const snapshot = list.data;

  // Ids excluídos ficam fora da lista na hora: uma recarga que ainda traga o plano não o faz reaparecer.
  const [removedIds, setRemovedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [savedById, setSavedById] = useState<ReadonlyMap<string, SavedPlan>>(() => new Map());

  // Mostra o valor que a API acabou de devolver. Não depende da lista do render anterior: só do contador de cargas.
  const handleSaved = (saved: Plan): void => {
    const savedAfterRequest = requestCount.current;
    setSavedById((previous) => new Map(previous).set(saved.id, { plan: saved, savedAfterRequest }));
    list.reload();
  };
  const form = usePlanForm(handleSaved);

  const handleDeleted = (planId: string): void => {
    // O painel não fica aberto editando um plano que não existe mais.
    if (form.editingPlan?.id === planId) form.close();
    setRemovedIds((previous) => new Set(previous).add(planId));
    list.reload();
    onDeleted(planId);
  };
  const deletion = usePlanDeletion(handleDeleted);

  const plans = useMemo(() => {
    if (snapshot === undefined) return undefined;
    return mergeSavedPlans(snapshot, savedById, removedIds);
  }, [snapshot, savedById, removedIds]);

  const subscriberCounts = useMemo(
    () => (counts.data === undefined ? undefined : toSubscriberCounts(counts.data)),
    [counts.data],
  );

  const reload = (): void => {
    list.reload();
    counts.reload();
  };

  return {
    plans,
    subscriberCounts,
    error: list.error,
    isLoading: list.isLoading,
    reload,
    form,
    deletion,
  };
}
