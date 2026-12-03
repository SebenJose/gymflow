import type { ReactElement } from 'react';
import type { MonthBar } from '../utils/training-stats';

type MonthlyChartProps = {
  bars: MonthBar[];
  monthlyGoal: number | null;
};

// Alturas fixas em degraus de 10%: o Tailwind só gera classes escritas inteiras no código.
const BAR_HEIGHT_CLASSES: readonly string[] = [
  'h-[0%]',
  'h-[10%]',
  'h-[20%]',
  'h-[30%]',
  'h-[40%]',
  'h-[50%]',
  'h-[60%]',
  'h-[70%]',
  'h-[80%]',
  'h-[90%]',
  'h-[100%]',
];
const MAX_STEP = BAR_HEIGHT_CLASSES.length - 1;
const EMPTY_BAR_CLASS = 'h-[0%]';

// Valor positivo nunca fica invisível: o degrau mínimo é 10%, mesmo que a conta arredonde para zero.
function barHeightClass(value: number, max: number): string {
  if (value <= 0 || max <= 0) return EMPTY_BAR_CLASS;
  const step = Math.max(1, Math.round((value / max) * MAX_STEP));
  return BAR_HEIGHT_CLASSES[step] ?? EMPTY_BAR_CLASS;
}

function trainingCountLabel(value: number): string {
  return value === 1 ? '1 treino' : `${value} treinos`;
}

export function MonthlyChart({ bars, monthlyGoal }: MonthlyChartProps): ReactElement {
  const max = Math.max(0, ...bars.map((bar) => bar.value));
  const lastIndex = bars.length - 1;

  return (
    <section
      aria-labelledby="monthly-chart-title"
      className="flex min-h-[420px] flex-col gap-6 rounded-2xl border border-border bg-surface p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="monthly-chart-title" className="text-lg font-semibold text-foreground">
          Treinos por mês
        </h2>
        <p className="text-sm text-muted">
          {monthlyGoal === null
            ? 'Dias com treino concluído em cada mês'
            : `Meta: ${monthlyGoal} treinos/mês`}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-3">
        {/* pt-7 abre espaço para o valor acima da barra mais alta; as barras usam a altura interna. */}
        <ul className="flex min-h-56 flex-1 items-end gap-3 pt-7 sm:gap-5">
          {bars.map((bar, index) => {
            const isCurrent = index === lastIndex;
            return (
              <li key={bar.key} className="flex h-full flex-1 items-end">
                <div
                  aria-hidden="true"
                  className={`relative w-full rounded-md ${isCurrent ? 'bg-primary' : 'bg-border-strong'} ${barHeightClass(bar.value, max)}`}
                >
                  <span
                    className={`absolute inset-x-0 -top-6 text-center text-[13px] font-semibold ${isCurrent ? 'text-primary' : 'text-muted'}`}
                  >
                    {bar.value}
                  </span>
                </div>
                <span className="sr-only">{`${bar.name}: ${trainingCountLabel(bar.value)}`}</span>
              </li>
            );
          })}
        </ul>
        <div aria-hidden="true" className="flex gap-3 sm:gap-5">
          {bars.map((bar) => (
            <span key={bar.key} className="flex-1 text-center text-xs text-muted">
              {bar.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
