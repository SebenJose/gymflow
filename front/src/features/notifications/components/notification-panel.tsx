'use client';

import { useRef, useState, type ReactElement, type RefObject } from 'react';
import { usePanelDismiss } from '../hooks/use-panel-dismiss';
import type { AppNotification, NotificationList } from '../schemas/notification-schema';
import { NotificationItem } from './notification-item';
import { PanelMessage } from './panel-message';

type NotificationPanelProps = {
  id: string;
  list: NotificationList | undefined;
  hasError: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  actions: {
    close: () => void;
    open: (notification: AppNotification) => void;
    markAllRead: () => void;
  };
};

// Painel do sino: no desktop, ancorado à direita do botão; no mobile, com a largura da tela
// (o sino fica antes do menu, e ancorado nele o painel sairia pela esquerda).
export function NotificationPanel({
  id,
  list,
  hasError,
  triggerRef,
  actions,
}: NotificationPanelProps): ReactElement {
  const panelRef = useRef<HTMLDivElement>(null);
  // Fixado na abertura: o painel é montado de novo a cada vez que abre.
  const [now] = useState(() => new Date());
  usePanelDismiss(panelRef, triggerRef, actions.close);

  return (
    <div
      ref={panelRef}
      id={id}
      role="region"
      aria-label="Notificações"
      className="fixed inset-x-5 top-16 z-50 flex max-h-[70vh] flex-col rounded-xl border border-border bg-surface shadow-lg md:absolute md:inset-x-auto md:top-full md:right-0 md:mt-2 md:w-[360px]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-foreground">Notificações</h2>
        {list !== undefined && list.unreadCount > 0 ? (
          <button
            type="button"
            onClick={actions.markAllRead}
            className="cursor-pointer text-xs font-medium text-primary hover:underline"
          >
            Marcar todas como lidas
          </button>
        ) : null}
      </div>
      <div className="overflow-y-auto p-2">
        {hasError ? (
          <PanelMessage text="Não foi possível carregar as notificações." />
        ) : list === undefined ? (
          <PanelMessage text="Carregando…" />
        ) : list.items.length === 0 ? (
          <PanelMessage text="Nenhuma notificação por enquanto." />
        ) : (
          <ul className="flex flex-col gap-0.5">
            {list.items.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                now={now}
                onOpen={actions.open}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
