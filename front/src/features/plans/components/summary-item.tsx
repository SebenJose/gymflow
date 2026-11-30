import type { ReactElement } from 'react';

type SummaryItemProps = {
  label: string;
  children: ReactElement | string;
};

export function SummaryItem({ label, children }: SummaryItemProps): ReactElement {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm text-muted">{label}</p>
      <div className="text-base font-semibold text-foreground">{children}</div>
    </div>
  );
}
