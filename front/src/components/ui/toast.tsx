'use client';

import { CircleAlert, CircleCheck, X } from 'lucide-react';
import type { ReactElement } from 'react';

export type ToastVariant = 'success' | 'error';

type ToastProps = {
  variant: ToastVariant;
  title: string;
  description?: string | undefined;
  onDismiss: () => void;
};

const VARIANT_CLASSES: Record<ToastVariant, { border: string; icon: string }> = {
  success: { border: 'border-success/30', icon: 'text-success' },
  error: { border: 'border-danger/30', icon: 'text-danger' },
};

export function Toast({ variant, title, description, onDismiss }: ToastProps): ReactElement {
  const Icon = variant === 'success' ? CircleCheck : CircleAlert;
  const classes = VARIANT_CLASSES[variant];

  return (
    <div
      className={`flex w-[360px] max-w-full items-center gap-3 rounded-xl border bg-surface px-4 py-3.5 shadow-lg ${classes.border}`}
    >
      <Icon aria-hidden="true" className={`size-5 shrink-0 ${classes.icon}`} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description ? <p className="text-[13px] text-muted">{description}</p> : null}
      </div>
      <button
        type="button"
        aria-label="Fechar notificação"
        onClick={onDismiss}
        className="rounded-md p-1 text-muted transition-colors hover:text-foreground"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
