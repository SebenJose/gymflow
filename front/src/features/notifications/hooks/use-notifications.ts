'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toErrorMessage } from '@/lib/error-message';
import { useAsync } from '@/lib/use-async';
import { toast } from '@/stores/toast-store';
import type { AppNotification, NotificationList } from '../schemas/notification-schema';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notifications-service';

// Consulta periódica (decisão do Fernando na B7): sem conexão aberta com o servidor.
const POLL_INTERVAL_MS = 60_000;
const MARK_ALL_ERROR = 'Não foi possível marcar as notificações como lidas.';

export type UseNotificationsResult = {
  list: NotificationList | undefined;
  hasError: boolean;
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
  open: (notification: AppNotification) => void;
  markAllRead: () => void;
};

export function useNotifications(): UseNotificationsResult {
  const { data, error, reload } = useAsync(listNotifications);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  // Estável: o painel usa como dependência do efeito que escuta Esc e clique fora.
  const close = useCallback((): void => setIsOpen(false), []);

  // A cada minuto com a aba visível, e logo que ela volta a ficar visível.
  useEffect(() => {
    const refreshIfVisible = (): void => {
      if (document.visibilityState === 'visible') reload();
    };
    const timer = window.setInterval(refreshIfVisible, POLL_INTERVAL_MS);
    document.addEventListener('visibilitychange', refreshIfVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshIfVisible);
    };
  }, [reload]);

  return {
    list: data,
    hasError: error !== undefined && data === undefined,
    isOpen,
    toggle: () => {
      // Abrir o painel também atualiza a lista.
      if (!isOpen) reload();
      setIsOpen(!isOpen);
    },
    close,
    open: (notification) => {
      setIsOpen(false);
      // Marcar como lida é acessório: se falhar, a navegação segue e a próxima consulta corrige.
      if (notification.readAt === null) {
        void markNotificationRead(notification.id).then(reload, () => undefined);
      }
      if (notification.link !== null) router.push(notification.link);
    },
    markAllRead: () => {
      markAllNotificationsRead().then(reload, (cause: unknown) =>
        toast.error(toErrorMessage(cause, MARK_ALL_ERROR)),
      );
    },
  };
}
