import type { PlanPayload } from '../services/plans-admin-service';
import type { Plan } from '../schemas/plan-schema';
import type { PlanFormValues } from '../schemas/plan-form-schema';
import { centsToPriceInput, parseBrlToCents } from './brl-price';

export function planToFormValues(plan: Plan): PlanFormValues {
  return {
    name: plan.name,
    description: plan.description ?? '',
    monthlyPrice: centsToPriceInput(plan.monthlyPriceCents),
    durationMonths: plan.durationMonths,
    isActive: plan.isActive,
  };
}

// Devolve undefined só se o texto da mensalidade for inválido; o schema já barra esse caso antes do envio.
export function toPlanPayload(values: PlanFormValues): PlanPayload | undefined {
  const monthlyPriceCents = parseBrlToCents(values.monthlyPrice);
  if (monthlyPriceCents === undefined) return undefined;
  return {
    name: values.name,
    description: values.description === '' ? null : values.description,
    monthlyPriceCents,
    durationMonths: values.durationMonths,
    isActive: values.isActive,
  };
}
