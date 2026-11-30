'use client';

import type { ReactElement } from 'react';
import { Toaster } from '@/components/ui/toaster';
import { useToastStore } from '@/stores/toast-store';

// Liga a store global ao Toaster apresentacional; fica no root para valer em todas as telas.
export function ToastRegion(): ReactElement {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  return <Toaster toasts={toasts} onDismiss={removeToast} />;
}
