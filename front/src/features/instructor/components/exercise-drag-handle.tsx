'use client';

import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { useId, type KeyboardEvent, type ReactElement } from 'react';
import { ActionMenuList, type ActionMenuItem } from '@/components/ui/action-menu-list';
import { ICON_BUTTON_CLASSES } from '../constants/exercise-table';
import { useDragHandleMenu } from '../hooks/use-drag-handle-menu';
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
  const { isOpen, triggerRef, close, onPointerDown, onClick } = useDragHandleMenu(onDragStart);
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

  const items = moveMenuItems(index, count, onMove);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-drag-handle
        aria-label={`Mover exercício ${index + 1} de ${count}. Setas para cima e para baixo movem; Enter abre as opções`}
        aria-keyshortcuts="ArrowUp ArrowDown"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        disabled={count <= 1}
        onPointerDown={onPointerDown}
        onClick={onClick}
        onKeyDown={handleKeyDown}
        className={`${ICON_BUTTON_CLASSES} cursor-grab touch-none active:cursor-grabbing`}
      >
        <GripVertical aria-hidden="true" className="size-4" />
      </button>
      {isOpen ? (
        // A lista se alinha à direita da caixa: com largura dela, o menu abre para a direita da alça.
        <div className="absolute top-8 left-0 w-56">
          <ActionMenuList
            id={menuId}
            label={`Mover exercício ${index + 1}`}
            items={items}
            triggerRef={triggerRef}
            onClose={close}
          />
        </div>
      ) : null}
    </div>
  );
}

function moveMenuItems(
  index: number,
  count: number,
  onMove: (to: number) => void,
): ActionMenuItem[] {
  return [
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
}
