import Link from 'next/link';
import type { ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type LinkButtonVariant = 'primary' | 'secondary' | 'ghost';

type LinkButtonProps = {
  href: string;
  variant: LinkButtonVariant;
  children: ReactNode;
  className?: string | undefined;
  'aria-label'?: string | undefined;
};

// <Link> não é <button>, então o visual de botão fica aqui em vez de no componente Button.
const BASE_CLASSES =
  'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[10px] px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none';

const VARIANT_CLASSES: Record<LinkButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'border border-border-strong bg-surface text-foreground hover:bg-surface-2',
  ghost: 'text-foreground hover:bg-surface',
};

export function LinkButton({
  href,
  variant,
  children,
  className,
  'aria-label': ariaLabel,
}: LinkButtonProps): ReactElement {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={cn(BASE_CLASSES, VARIANT_CLASSES[variant], className)}
    >
      {children}
    </Link>
  );
}
