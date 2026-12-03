import type { ReactElement } from 'react';
import { formatDate } from '@/lib/format';

type AssessmentSummaryItemProps = {
  label: string;
  // Data `YYYY-MM-DD`; sem data, mostra um traço.
  date: string | undefined;
};

export function AssessmentSummaryItem({ label, date }: AssessmentSummaryItemProps): ReactElement {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-surface-2 px-4 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-lg font-semibold text-foreground tabular-nums">
        {date === undefined ? '—' : formatDate(date)}
      </dd>
    </div>
  );
}
