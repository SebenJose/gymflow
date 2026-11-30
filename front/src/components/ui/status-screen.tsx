import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

type StatusScreenProps = {
  code: string;
  icon: LucideIcon;
  title: string;
  description: string;
  actions: ReactNode;
};

// Apresentacional: quem usa decide o espaço vertical e o landmark (main, div) da página.
export function StatusScreen({
  code,
  icon: Icon,
  title,
  description,
  actions,
}: StatusScreenProps): ReactElement {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6">
      <p
        aria-hidden="true"
        className="text-[120px]/[126px] font-semibold tracking-[-3.6px] text-border"
      >
        {code}
      </p>
      <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-surface">
        <Icon aria-hidden="true" className="size-[26px] text-primary" />
      </div>
      <div className="flex w-[528px] max-w-full flex-col items-center gap-2.5 px-6 text-center md:px-0 lg:px-6">
        <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl lg:text-[28px]">
          {title}
        </h1>
        <p className="text-base/[25px] text-muted">{description}</p>
      </div>
      {actions}
    </div>
  );
}
