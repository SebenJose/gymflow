import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

type AvatarProps = {
  name: string;
  size: AvatarSize;
  bordered?: boolean | undefined;
  className?: string | undefined;
};

// O texto acompanha o tamanho: iniciais maiores em avatares maiores.
const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'size-9 text-xs',
  md: 'size-10 text-xs',
  lg: 'size-16 text-xl',
  xl: 'size-12 text-sm',
};

// Decorativo: o nome costuma aparecer em texto ao lado, então fica oculto para leitores de tela.
export function Avatar({ name, size, bordered = false, className }: AvatarProps): ReactElement {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-surface-2 font-semibold text-foreground',
        SIZE_CLASSES[size],
        bordered && 'border border-border-strong',
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
