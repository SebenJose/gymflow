'use client';

import { useRef, useState } from 'react';
import type { PlanChangePreview } from '../schemas/plan-change-schema';
import { previewPlanChange } from '../services/subscriptions-admin-service';

export type PreviewState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; preview: PlanChangePreview };

export type UsePlanChangePreviewResult = {
  state: PreviewState;
  load: (subscriptionId: string, planId: string) => void;
  clear: () => void;
};

// Prévia do plano escolhido no select; só a resposta da última escolha entra na tela.
export function usePlanChangePreview(): UsePlanChangePreviewResult {
  const [state, setState] = useState<PreviewState>({ status: 'idle' });
  const latest = useRef(0);

  const fetchPreview = async (
    subscriptionId: string,
    planId: string,
    id: number,
  ): Promise<void> => {
    try {
      const preview = await previewPlanChange(subscriptionId, planId);
      if (id === latest.current) setState({ status: 'ready', preview });
    } catch {
      if (id === latest.current) setState({ status: 'error' });
    }
  };

  const clear = (): void => {
    latest.current += 1;
    setState({ status: 'idle' });
  };

  return {
    state,
    load: (subscriptionId, planId) => {
      clear();
      if (planId === '') return;
      setState({ status: 'loading' });
      void fetchPreview(subscriptionId, planId, latest.current);
    },
    clear,
  };
}
