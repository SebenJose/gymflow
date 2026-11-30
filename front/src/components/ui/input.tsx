import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';

// Compartilhado com textarea e select para que todos os controles de formulário tenham a mesma aparência.
export const CONTROL_BASE_CLASSES =
  'w-full rounded-[10px] border border-border bg-surface px-3.5 text-[15px] text-foreground transition-colors placeholder:text-muted aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-60';

// Afasta o texto do ícone à esquerda (o padding do ícone sobrepõe o px-3.5 da base).
const ICON_PADDING_CLASSES = 'pl-10';

type InputProps = ComponentProps<'input'> & {
  icon?: LucideIcon | undefined;
};

export function Input({ className, icon: Icon, ...rest }: InputProps): ReactElement {
  const control = (
    <input
      {...rest}
      className={`${CONTROL_BASE_CLASSES} h-12 ${Icon ? ICON_PADDING_CLASSES : ''} ${className ?? ''}`}
    />
  );

  if (!Icon) return control;

  return (
    <div className="relative w-full">
      <Icon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted"
      />
      {control}
    </div>
  );
}
