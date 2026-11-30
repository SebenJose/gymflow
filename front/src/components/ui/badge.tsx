import type { ReactElement, ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'success' | 'danger' | 'primary';

type BadgeProps = {
  tone?: BadgeTone | undefined;
  dot?: boolean | undefined;
  children: ReactNode;
};

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-2 text-foreground',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
  primary: 'bg-primary/15 text-primary',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-foreground',
  success: 'bg-success',
  danger: 'bg-danger',
  primary: 'bg-primary',
};

export function Badge({ tone = 'neutral', dot = false, children }: BadgeProps): ReactElement {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_CLASSES[tone]}`}
    >
      {dot ? (
        <span aria-hidden="true" className={`size-1.5 rounded-full ${DOT_CLASSES[tone]}`} />
      ) : null}
      {children}
    </span>
  );
}
