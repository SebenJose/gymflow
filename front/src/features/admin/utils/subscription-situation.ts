import type { BadgeTone } from '@/components/ui/badge';
import type { SituationFilter, SubscriptionSituation } from '../schemas/subscription-schema';

type SituationView = { label: string; tone: BadgeTone };

export const SITUATION_VIEW: Record<SubscriptionSituation, SituationView> = {
  active: { label: 'Ativa', tone: 'success' },
  pending: { label: 'Pendente', tone: 'neutral' },
  overdue: { label: 'Inadimplente', tone: 'danger' },
  suspended: { label: 'Suspensa', tone: 'neutral' },
  cancelled: { label: 'Cancelada', tone: 'neutral' },
};

// Abas do protótipo; "Suspensas" não tem aba (aparecem em "Todas").
export const SITUATION_TABS: readonly { value: SituationFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'active', label: 'Ativas' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'overdue', label: 'Inadimplentes' },
  { value: 'cancelled', label: 'Canceladas' },
];
