import { Check } from 'lucide-react';
import type { ReactElement } from 'react';

type PlanBenefitsProps = {
  benefits: readonly string[];
};

// Lista de benefícios dos cards de plano (vitrine e tela de planos do aluno).
export function PlanBenefits({ benefits }: PlanBenefitsProps): ReactElement | null {
  if (benefits.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2.5">
      {benefits.map((benefit) => (
        <li key={benefit} className="flex items-start gap-2.5 text-sm text-foreground">
          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          {benefit}
        </li>
      ))}
    </ul>
  );
}
