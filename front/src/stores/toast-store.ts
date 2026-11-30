import { create } from 'zustand';
import type { ToastVariant } from '@/components/ui/toast';
import type { ToastEntry } from '@/components/ui/toaster';

export const TOAST_DURATION_MS = 4000;

type ToastStoreState = {
  toasts: ToastEntry[];
  addToast: (toast: ToastEntry) => void;
  removeToast: (id: number) => void;
};

export const useToastStore = create<ToastStoreState>()((set) => ({
  toasts: [],
  addToast: (toast) => set((state) => ({ toasts: [...state.toasts, toast] })),
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

let lastToastId = 0;

// Fora de componentes (ex.: callbacks de API), por isso lê o estado com getState.
function showToast(variant: ToastVariant, title: string, description?: string | undefined): void {
  lastToastId += 1;
  const id = lastToastId;
  const { addToast, removeToast } = useToastStore.getState();
  addToast({ id, variant, title, description });
  setTimeout(() => removeToast(id), TOAST_DURATION_MS);
}

export const toast = {
  success: (title: string, description?: string | undefined): void =>
    showToast('success', title, description),
  error: (title: string, description?: string | undefined): void =>
    showToast('error', title, description),
};
