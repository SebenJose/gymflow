'use client';

import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, type KeyboardEvent, type ReactElement, type RefObject } from 'react';

export type ActionMenuItem = {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  tone?: 'default' | 'danger' | undefined;
  disabled?: boolean | undefined;
};

type ActionMenuListProps = {
  id: string;
  label: string;
  items: readonly ActionMenuItem[];
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: (returnFocus: boolean) => void;
};

const ITEM_CLASSES =
  'flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50';

function menuItems(menu: HTMLElement | null): HTMLButtonElement[] {
  return menu === null ? [] : [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
}

// Setas e Home/End andam pelos itens habilitados; Esc e Tab fecham.
function handleKeyDown(
  event: KeyboardEvent<HTMLDivElement>,
  menu: HTMLElement | null,
  onClose: (returnFocus: boolean) => void,
): void {
  const enabled = menuItems(menu).filter((item) => !item.disabled);
  const current = enabled.findIndex((item) => item === document.activeElement);
  const moves: Record<string, number> = {
    ArrowDown: (current + 1) % enabled.length,
    ArrowUp: (current - 1 + enabled.length) % enabled.length,
    Home: 0,
    End: enabled.length - 1,
  };
  if (event.key === 'Escape' || event.key === 'Tab') {
    event.preventDefault();
    onClose(true);
  } else if (event.key in moves) {
    event.preventDefault();
    enabled[moves[event.key] ?? 0]?.focus();
  }
}

export function ActionMenuList({
  id,
  label,
  items,
  triggerRef,
  onClose,
}: ActionMenuListProps): ReactElement {
  const menuRef = useRef<HTMLDivElement>(null);

  // Foco inicial só ao abrir: refazê-lo a cada render do pai levaria o foco de volta ao
  // primeiro item enquanto a pessoa anda pelas setas.
  useEffect(() => {
    menuItems(menuRef.current)
      .find((item) => !item.disabled)
      ?.focus();
  }, []);

  useEffect(() => {
    const closeOnOutside = (event: PointerEvent): void => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      onClose(false);
    };
    document.addEventListener('pointerdown', closeOnOutside);
    return () => document.removeEventListener('pointerdown', closeOnOutside);
  }, [onClose, triggerRef]);

  return (
    <div
      ref={menuRef}
      id={id}
      role="menu"
      aria-label={label}
      onKeyDown={(event) => handleKeyDown(event, menuRef.current, onClose)}
      className="absolute top-full right-0 z-30 mt-1.5 flex min-w-56 flex-col gap-0.5 rounded-xl border border-border-strong bg-surface p-1.5 shadow-lg"
    >
      {items.map(({ label: itemLabel, icon: Icon, onSelect, tone, disabled }) => (
        <button
          key={itemLabel}
          type="button"
          role="menuitem"
          disabled={disabled}
          onClick={() => {
            onClose(true);
            onSelect();
          }}
          className={`${ITEM_CLASSES} ${tone === 'danger' ? 'text-danger' : 'text-foreground'}`}
        >
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          {itemLabel}
        </button>
      ))}
    </div>
  );
}
