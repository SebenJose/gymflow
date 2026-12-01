import { z } from 'zod';
import { parseBrlToCents } from '../utils/brl-price';

// Limites espelham o DTO da API (create-plan.dto.ts / plan-constraints.ts).
const PLAN_NAME_MAX_LENGTH = 80;
const PLAN_DESCRIPTION_MAX_LENGTH = 500;
export const PLAN_MIN_DURATION_MONTHS = 1;
export const PLAN_MAX_DURATION_MONTHS = 24;
const DEFAULT_DURATION_MONTHS = 1;

const NAME_REQUIRED_MESSAGE = 'Informe o nome do plano.';
const NAME_TOO_LONG_MESSAGE = `O nome deve ter no máximo ${PLAN_NAME_MAX_LENGTH} caracteres.`;
const DESCRIPTION_TOO_LONG_MESSAGE = `A descrição deve ter no máximo ${PLAN_DESCRIPTION_MAX_LENGTH} caracteres.`;
const PRICE_REQUIRED_MESSAGE = 'Informe a mensalidade.';
const PRICE_INVALID_MESSAGE = 'Use um valor como 149,90 ou 1.290,00.';
const DURATION_REQUIRED_MESSAGE = 'Informe a duração em meses.';
const DURATION_RANGE_MESSAGE = `A duração deve ficar entre ${PLAN_MIN_DURATION_MONTHS} e ${PLAN_MAX_DURATION_MONTHS} meses.`;

// A mensalidade fica como texto (pt-BR) e vira centavos no envio; por isso não há transform aqui.
export const planFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, NAME_REQUIRED_MESSAGE)
    .max(PLAN_NAME_MAX_LENGTH, NAME_TOO_LONG_MESSAGE),
  description: z.string().trim().max(PLAN_DESCRIPTION_MAX_LENGTH, DESCRIPTION_TOO_LONG_MESSAGE),
  monthlyPrice: z
    .string()
    .trim()
    .min(1, PRICE_REQUIRED_MESSAGE)
    .refine((value) => parseBrlToCents(value) !== undefined, PRICE_INVALID_MESSAGE),
  durationMonths: z
    .number({ error: DURATION_REQUIRED_MESSAGE })
    .int(DURATION_RANGE_MESSAGE)
    .min(PLAN_MIN_DURATION_MONTHS, DURATION_RANGE_MESSAGE)
    .max(PLAN_MAX_DURATION_MONTHS, DURATION_RANGE_MESSAGE),
  isActive: z.boolean(),
});

export type PlanFormValues = z.infer<typeof planFormSchema>;

export const PLAN_FORM_DEFAULT_VALUES: PlanFormValues = {
  name: '',
  description: '',
  monthlyPrice: '',
  durationMonths: DEFAULT_DURATION_MONTHS,
  isActive: true,
};
