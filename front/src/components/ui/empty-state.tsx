import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode | undefined;
};

// Conteúdo apenas: quem usa decide a superfície (ex.: envolver em Card) e o espaço disponível.
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps): ReactElement {
  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-background">
        <Icon aria-hidden="true" className="size-[26px] text-muted" />
      </div>
      <div className="flex w-[260px] max-w-full flex-col gap-1.5">
        <p className="text-[17px] font-semibold text-foreground">{title}</p>
        <p className="text-sm/[21px] text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}
