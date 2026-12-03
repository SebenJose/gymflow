import type { ReactElement } from 'react';
import { formatCents } from '@/lib/format';

type PlanPriceProps = {
  cents: number;
};

const CURRENCY_SEPARATOR = ' ';

// O protótipo mostra o símbolo da moeda menor que o valor: "R$" e "89,90" em tamanhos diferentes.
function splitCurrency(formatted: string): { symbol: string; amount: string } {
  const separatorIndex = formatted.indexOf(CURRENCY_SEPARATOR);
  if (separatorIndex === -1) return { symbol: '', amount: formatted };
  return {
    symbol: formatted.slice(0, separatorIndex),
    amount: formatted.slice(separatorIndex + 1),
  };
}

export function PlanPrice({ cents }: PlanPriceProps): ReactElement {
  const { symbol, amount } = splitCurrency(formatCents(cents));
  return (
    <p className="flex items-end gap-1.5 text-foreground">
      <span className="text-lg font-medium">{symbol}</span>
      <span className="text-5xl leading-[1.05] font-semibold tracking-[-1.4px]">{amount}</span>
      <span className="text-[15px] text-muted">/mês</span>
    </p>
  );
}
