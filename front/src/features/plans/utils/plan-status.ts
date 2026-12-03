import type { BadgeTone } from '@/components/ui/badge';
import type { PlanStatus } from '../schemas/plan-schema';

export const PLAN_STATUS_LABELS: Record<PlanStatus, string> = {
  draft: 'Rascunho',
  active: 'Ativo',
  inactive: 'Inativo',
};

export const PLAN_STATUS_TONES: Record<PlanStatus, BadgeTone> = {
  draft: 'primary',
  active: 'success',
  inactive: 'neutral',
};
