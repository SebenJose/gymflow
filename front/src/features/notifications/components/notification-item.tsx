import type { ReactElement } from 'react';
import type { AppNotification } from '../schemas/notification-schema';
import { relativeTime } from '../utils/relative-time';

type NotificationItemProps = {
  notification: AppNotification;
  now: Date;
  onOpen: (notification: AppNotification) => void;
};

// Uma linha do painel: a não lida leva o ponto e o título em destaque.
export function NotificationItem({
  notification,
  now,
  onOpen,
}: NotificationItemProps): ReactElement {
  const isUnread = notification.readAt === null;
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(notification)}
        className="flex w-full cursor-pointer gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-2 focus-visible:bg-surface-2"
      >
        <span
          aria-hidden="true"
          className={`mt-1.5 size-2 shrink-0 rounded-full ${isUnread ? 'bg-primary' : 'bg-transparent'}`}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={`text-sm ${isUnread ? 'font-semibold text-foreground' : 'text-muted'}`}>
            {isUnread ? <span className="sr-only">Não lida: </span> : null}
            {notification.title}
          </span>
          <span className="text-sm text-muted">{notification.body}</span>
          <span className="text-xs text-muted">{relativeTime(notification.createdAt, now)}</span>
        </span>
      </button>
    </li>
  );
}
