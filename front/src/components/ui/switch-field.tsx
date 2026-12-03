import type { ComponentProps, ReactElement } from 'react';

type SwitchFieldProps = Omit<ComponentProps<'input'>, 'type' | 'role' | 'className'> & {
  label: string;
  hint: string;
};

// Checkbox com cara de interruptor. O input continua nativo (teclado e leitor de tela de graça);
// a trilha é desenhada pelo span irmão com `peer-*`.
export function SwitchField({ label, hint, ...inputProps }: SwitchFieldProps): ReactElement {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="flex flex-col gap-1">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-[13px] text-muted">{hint}</span>
      </span>
      <input {...inputProps} type="checkbox" role="switch" className="peer sr-only" />
      <span
        aria-hidden="true"
        className="flex h-6 w-11 shrink-0 items-center rounded-full border border-border-strong bg-surface-2 p-0.5 transition-colors peer-checked:justify-end peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface peer-disabled:opacity-60"
      >
        <span className="size-5 rounded-full bg-foreground" />
      </span>
    </label>
  );
}
