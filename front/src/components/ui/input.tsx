import type { ComponentProps, ReactElement } from 'react';

// Compartilhado com textarea e select para que todos os controles de formulário tenham a mesma aparência.
export const CONTROL_BASE_CLASSES =
  'w-full rounded-[10px] border border-border bg-surface px-3.5 text-[15px] text-foreground transition-colors placeholder:text-muted aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-60';

export function Input({ className, ...rest }: ComponentProps<'input'>): ReactElement {
  return <input {...rest} className={`${CONTROL_BASE_CLASSES} h-12 ${className ?? ''}`} />;
}
