import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { KpiCell, KpiTone } from '../utils/kpi-captions';

const TONE_CLASSES: Record<KpiTone, string> = {
  success: 'text-success',
  danger: 'text-danger',
  muted: 'text-muted',
};

type AttendanceSummaryCardsProps = {
  cells: readonly KpiCell[];
};

// Os quatro números do mês num único cartão, separados por divisórias, como no protótipo.
export function AttendanceSummaryCards({ cells }: AttendanceSummaryCardsProps): ReactElement {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface lg:grid-cols-4">
      {cells.map((cell, index) => (
        <div
          key={cell.label}
          className={cn(
            'flex flex-col gap-2 p-5 lg:p-6',
            index % 2 === 1 && 'border-l border-border',
            index >= 2 && 'border-t border-border lg:border-t-0',
            index === 2 && 'lg:border-l',
          )}
        >
          <dt className="text-sm text-muted">{cell.label}</dt>
          <dd className="flex flex-col gap-2">
            <span className="text-[28px] leading-none font-semibold text-foreground lg:text-[32px]">
              {cell.value}
            </span>
            <span className={cn('text-[13px]', TONE_CLASSES[cell.tone])}>{cell.caption}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
