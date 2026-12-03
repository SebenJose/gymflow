'use client';

import { Ellipsis } from 'lucide-react';
import { useId, useRef, useState, type ReactElement } from 'react';
import { ActionMenuList, type ActionMenuItem } from './action-menu-list';

export type { ActionMenuItem } from './action-menu-list';

type ActionMenuProps = {
  // Nome acessível do botão, ex.: "Ações de Mariana Lopes".
  label: string;
  items: readonly ActionMenuItem[];
};

// Menu "⋯" de uma linha, ancorado à direita do botão. O contêiner da tabela não pode cortar o
// que transborda (sem overflow-hidden). Fecha com Esc, Tab ou clique fora; o foco volta ao botão.
export function ActionMenu({ label, items }: ActionMenuProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const close = (returnFocus: boolean): void => {
    setIsOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  return (
    <div className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((current) => !current)}
        className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
      >
        <Ellipsis aria-hidden="true" className="size-4" />
      </button>
      {isOpen ? (
        <ActionMenuList
          id={menuId}
          label={label}
          items={items}
          triggerRef={triggerRef}
          onClose={close}
        />
      ) : null}
    </div>
  );
}
