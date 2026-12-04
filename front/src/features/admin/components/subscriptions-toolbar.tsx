import { Search } from 'lucide-react';
import type { ReactElement } from 'react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { SituationFilter, SubscriptionQuery } from '../schemas/subscription-schema';
import { SituationTabs } from './situation-tabs';

const ALL_PLANS = '';

type PlanFilterOption = { id: string; name: string };

type SubscriptionsToolbarProps = {
  query: SubscriptionQuery;
  searchInput: string;
  plans: readonly PlanFilterOption[];
  onSearch: (text: string) => void;
  onSituation: (situation: SituationFilter) => void;
  onPlan: (planId: string | undefined) => void;
};

// Busca, abas de situação e plano. A busca é adiada no hook; aqui só repassa o texto.
export function SubscriptionsToolbar({
  query,
  searchInput,
  plans,
  onSearch,
  onSituation,
  onPlan,
}: SubscriptionsToolbarProps): ReactElement {
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
      <div className="xl:w-80">
        <Input
          type="search"
          icon={Search}
          aria-label="Buscar por nome ou CPF"
          placeholder="Buscar por nome ou CPF"
          value={searchInput}
          onChange={(event) => onSearch(event.target.value)}
          className="h-10"
        />
      </div>
      <SituationTabs value={query.situation} onChange={onSituation} />
      <div className="xl:ml-auto xl:w-56">
        <Select
          aria-label="Filtrar por plano"
          value={query.planId ?? ALL_PLANS}
          onChange={(event) =>
            onPlan(event.target.value === ALL_PLANS ? undefined : event.target.value)
          }
          className="h-10"
        >
          <option value={ALL_PLANS}>Todos os planos</option>
          {plans.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
