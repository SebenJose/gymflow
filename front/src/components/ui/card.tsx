import type { ComponentProps, ReactElement } from 'react';

export function Card({ className, children, ...rest }: ComponentProps<'div'>): ReactElement {
  return (
    <div {...rest} className={`rounded-2xl border border-border bg-surface p-6 ${className ?? ''}`}>
      {children}
    </div>
  );
}
