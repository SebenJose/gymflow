'use client';

import { Bell } from 'lucide-react';
import { useId, useRef, type ReactElement } from 'react';
import { useNotifications } from '../hooks/use-notifications';
import { unreadBadge } from '../utils/relative-time';
import { NotificationPanel } from './notification-panel';

// Sino do cabeçalho: o selo mostra as não lidas; o clique abre o painel.
export function NotificationBell(): ReactElement {
  const { list, hasError, isOpen, toggle, close, open, markAllRead } = useNotifications();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const unread = list?.unreadCount ?? 0;
  const badge = unreadBadge(unread);
  const label =
    unread === 0
      ? 'Notificações'
      : `Notificações, ${unread} ${unread === 1 ? 'não lida' : 'não lidas'}`;

  return (
    <div className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-border text-foreground transition-colors hover:border-border-strong"
      >
        <Bell aria-hidden="true" className="size-4" />
        {badge === undefined ? null : (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
          >
            {badge}
          </span>
        )}
      </button>
      {isOpen ? (
        <NotificationPanel
          id={panelId}
          list={list}
          hasError={hasError}
          triggerRef={triggerRef}
          actions={{ close, open, markAllRead }}
        />
      ) : null}
    </div>
  );
}
