import type { BadgeTone } from '@/components/ui/badge';
import type { Plan, PlanStatus } from '../schemas/plan-schema';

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

type StatusToggle = { next: PlanStatus; label: string; done: string };

// Atalho da tabela: rascunho é publicado, ativo é desativado e inativo volta a ser ativo.
const STATUS_TOGGLES: Record<PlanStatus, StatusToggle> = {
  draft: { next: 'active', label: 'Publicar', done: 'publicado' },
  active: { next: 'inactive', label: 'Desativar', done: 'desativado' },
  inactive: { next: 'active', label: 'Ativar', done: 'ativado' },
};

export function statusToggle(plan: Plan): StatusToggle {
  return STATUS_TOGGLES[plan.status];
}
