'use client';

import type { ReactElement } from 'react';
import { Toast, type ToastVariant } from '@/components/ui/toast';

export type ToastEntry = {
  id: number;
  variant: ToastVariant;
  title: string;
  description?: string | undefined;
};

type ToasterProps = {
  toasts: readonly ToastEntry[];
  onDismiss: (id: number) => void;
};

export function Toaster({ toasts, onDismiss }: ToasterProps): ReactElement {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-6 bottom-6 z-50 flex flex-col gap-3"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast
            variant={toast.variant}
            title={toast.title}
            description={toast.description}
            onDismiss={() => onDismiss(toast.id)}
          />
        </div>
      ))}
    </div>
  );
}
