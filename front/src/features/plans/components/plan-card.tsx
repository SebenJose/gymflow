import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Plan } from '../schemas/plan-schema';
import { centsToPriceInput } from '../utils/brl-price';
import type { PlanAction } from '../utils/plan-change';
import { PlanBenefits } from './plan-benefits';

type PlanCardProps = {
  plan: Plan;
  // undefined: é o plano atual do aluno.
  action: PlanAction | undefined;
  // Verdadeiro enquanto as matrículas carregam ou quando a matrícula não permite a ação.
  isDisabled: boolean;
  onSelect: (plan: Plan) => void;
};

const CARD_CLASSES = 'flex flex-col gap-5';
// Card já traz border-border. border-primary vem depois dela na folha de estilos gerada, então vence
// sem depender da ordem das classes no JSX (conferido no CSS do build).
const CURRENT_CARD_CLASSES = `${CARD_CLASSES} border-primary`;

export function PlanCard({ plan, action, isDisabled, onSelect }: PlanCardProps): ReactElement {
  const isCurrent = action === undefined;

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
      {/* "R$" menor que o valor, como no protótipo; o leitor de tela lê o preço inteiro. */}
      <p className="flex items-baseline gap-1 border-b border-border pb-5 text-foreground">
        <span className="text-base font-semibold">R$</span>
        <span className="text-[40px] leading-none font-semibold tracking-[-1px] tabular-nums">
          {centsToPriceInput(plan.monthlyPriceCents)}
        </span>
        <span className="text-sm text-muted">/mês</span>
      </p>
      <PlanBenefits benefits={plan.benefits} />
      <Button
        variant={action?.variant ?? 'secondary'}
        disabled={isCurrent || isDisabled}
        className="mt-auto w-full"
        onClick={() => onSelect(plan)}
      >
        {action?.label ?? 'Plano atual'}
      </Button>
    </Card>
  );
}
