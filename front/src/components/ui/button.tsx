import { Loader2 } from 'lucide-react';
import type { ComponentProps, MouseEvent, ReactElement } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'lg';

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
  isLoading?: boolean | undefined;
};

const BASE_CLASSES =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'border border-border-strong bg-surface text-foreground hover:bg-surface-2',
  ghost: 'text-muted hover:bg-surface hover:text-foreground',
  danger: 'border border-danger/35 bg-danger/10 text-danger hover:bg-danger/20',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-5 text-[15px]',
};

function cancelClick(event: MouseEvent<HTMLButtonElement>): void {
  event.preventDefault();
}

// O conteúdo continua renderizado durante o carregamento para o botão não mudar de largura.
// Durante o carregamento usa aria-disabled em vez de disabled: um botão desabilitado perde o
// foco e o teclado volta ao body. O clique é cancelado para não reenviar o formulário.
export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  type = 'button',
  className,
  children,
  onClick,
  ...rest
}: ButtonProps): ReactElement {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      onClick={isLoading ? cancelClick : onClick}
      aria-busy={isLoading || undefined}
      aria-disabled={isLoading || undefined}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className ?? ''}`}
    >
      {isLoading ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
