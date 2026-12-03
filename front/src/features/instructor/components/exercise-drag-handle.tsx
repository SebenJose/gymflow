'use client';

import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
import { ActionMenuList, type ActionMenuItem } from '@/components/ui/action-menu-list';
import { ICON_BUTTON_CLASSES } from '../constants/exercise-table';
import type { ExerciseReorder } from './exercise-field-row';

type ExerciseDragHandleProps = {
  index: number;
  count: number;
  reorder: Pick<ExerciseReorder, 'onDragStart' | 'onMove'>;
};

// Alça ⋮⋮ do protótipo. Arrastar com o ponteiro; setas com ela em foco; e, para quem não arrasta
// (trackpad, acionador, leitor de tela), clicar sem arrastar ou Enter abre "Mover para cima/baixo".
export function ExerciseDragHandle({
  index,
  count,
  reorder: { onDragStart, onMove },
}: ExerciseDragHandleProps): ReactElement {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    // Com modificador, as setas são atalhos do sistema (ex.: Cmd+↑ no macOS).
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const to = event.key === 'ArrowUp' ? index - 1 : event.key === 'ArrowDown' ? index + 1 : index;
    if (to === index) return;
    // Nas pontas a seta não move nada, mas também não deve rolar a página.
    event.preventDefault();
    if (to >= 0 && to < count) onMove(to);
  };

  const closeMenu = (returnFocus: boolean): void => {
    setIsMenuOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const items: ActionMenuItem[] = [
    {
      label: 'Mover para cima',
      icon: ArrowUp,
      disabled: index === 0,
      onSelect: () => onMove(index - 1),
    },
    {
      label: 'Mover para baixo',
      icon: ArrowDown,
      disabled: index === count - 1,
      onSelect: () => onMove(index + 1),
    },
  ];

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-drag-handle
        aria-label={`Mover exercício ${index + 1} de ${count}`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuOpen ? menuId : undefined}
        disabled={count <= 1}
        onPointerDown={(event) => onDragStart(event, () => setIsMenuOpen(true))}
        // Clique de ponteiro é tratado pelo arraste (que sabe se houve movimento); aqui só o do
        // teclado (Enter/Espaço), que chega com detail 0.
        onClick={(event) => {
          if (event.detail === 0) setIsMenuOpen((open) => !open);
        }}
        onKeyDown={handleKeyDown}
        className={`${ICON_BUTTON_CLASSES} cursor-grab touch-none active:cursor-grabbing`}
      >
        <GripVertical aria-hidden="true" className="size-4" />
      </button>
      {isMenuOpen ? (
        // A lista se alinha à direita da caixa: com largura dela, o menu abre para a direita da alça.
        <div className="absolute top-8 left-0 w-56">
          <ActionMenuList
            id={menuId}
            label={`Mover exercício ${index + 1}`}
            items={items}
            triggerRef={triggerRef}
            onClose={closeMenu}
          />
        </div>
      ) : null}
    </div>
  );
}
