import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatCents } from '@/lib/format';
import type { Plan } from '../schemas/plan-schema';
import { PlanBenefits } from './plan-benefits';

type PlanCardProps = {
  plan: Plan;
  isCurrent: boolean;
  // Falso enquanto as matrículas carregam ou quando já há uma matrícula em aberto.
  canContract: boolean;
  onSelect: (plan: Plan) => void;
};

const CARD_CLASSES = 'flex flex-col gap-5';
// Card já traz border-border. border-primary vem depois dela na folha de estilos gerada, então vence
// sem depender da ordem das classes no JSX (conferido no CSS do build).
const CURRENT_CARD_CLASSES = `${CARD_CLASSES} border-primary`;

function durationLabel(months: number): string {
  return months === 1 ? '1 mês de duração' : `${months} meses de duração`;
}

export function PlanCard({ plan, isCurrent, canContract, onSelect }: PlanCardProps): ReactElement {
  return (
    <Card className={isCurrent ? CURRENT_CARD_CLASSES : CARD_CLASSES}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">{plan.name}</h2>
        {isCurrent ? (
          <Badge tone="primary" dot>
            Seu plano
          </Badge>
        ) : plan.isFeatured ? (
          <Badge tone="primary">Mais popular</Badge>
        ) : null}
      </div>
      {plan.description ? <p className="text-sm text-muted">{plan.description}</p> : null}
      <div className="flex flex-col gap-1">
        <p className="flex items-baseline gap-1 text-foreground">
          <span className="text-3xl font-semibold tracking-tight">
            {formatCents(plan.monthlyPriceCents)}
          </span>
          <span className="text-sm text-muted">/mês</span>
        </p>
        <p className="text-sm text-muted">{durationLabel(plan.durationMonths)}</p>
      </div>
      <PlanBenefits benefits={plan.benefits} />
      <Button
        variant={isCurrent ? 'secondary' : 'primary'}
        disabled={isCurrent || !canContract}
        className="mt-auto w-full"
        onClick={() => onSelect(plan)}
      >
        {isCurrent ? 'Plano atual' : 'Contratar'}
      </Button>
    </Card>
  );
}
