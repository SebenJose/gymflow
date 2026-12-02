import type { Plan } from '../schemas/plan-schema';

// Cada carga leva o número da requisição que a pediu (ordem de envio, não de chegada).
export type PlansSnapshot = {
  requestedSeq: number;
  plans: Plan[];
};

// Plano salvo por id. `savedAfterRequest` é o número da última carga pedida até o salvamento:
// só uma carga pedida depois disso (que já reflete o salvamento) pode substituí-lo.
export type SavedPlan = {
  plan: Plan;
  savedAfterRequest: number;
};

// Uma carga pedida antes do salvamento ainda não reflete o plano salvo.
function isNotReflectedBy(saved: SavedPlan, snapshot: PlansSnapshot): boolean {
  return saved.savedAfterRequest >= snapshot.requestedSeq;
}

// Lista da tabela: a carga, com o valor salvo por cima enquanto ela não o reflete, mais os
// planos recém-criados ainda ausentes da carga, e sem os excluídos.
export function mergeSavedPlans(
  snapshot: PlansSnapshot,
  savedById: ReadonlyMap<string, SavedPlan>,
  removedIds: ReadonlySet<string>,
): Plan[] {
  const loadedIds = new Set(snapshot.plans.map((plan) => plan.id));

  const fromSnapshot = snapshot.plans.map((plan) => {
    const saved = savedById.get(plan.id);
    return saved !== undefined && isNotReflectedBy(saved, snapshot) ? saved.plan : plan;
  });

  const missingFromSnapshot = [...savedById.values()]
    .filter((saved) => !loadedIds.has(saved.plan.id) && isNotReflectedBy(saved, snapshot))
    .map((saved) => saved.plan);

  return [...fromSnapshot, ...missingFromSnapshot].filter((plan) => !removedIds.has(plan.id));
}
