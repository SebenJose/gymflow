import type { ReactElement } from 'react';

type ScreenReaderMoveButtonsProps = {
  index: number;
  count: number;
  onMove: (to: number, focus: 'up' | 'down') => void;
};

// No modo de leitura, o leitor de tela usa as setas para navegar e elas não chegam à alça.
// Estes botões ficam só para ele: invisíveis e fora do Tab (quem usa teclado tem as setas).
export function ScreenReaderMoveButtons({
  index,
  count,
  onMove,
}: ScreenReaderMoveButtonsProps): ReactElement {
  return (
    <>
      {index > 0 ? (
        <button
          type="button"
          data-sr-move="up"
          tabIndex={-1}
          className="sr-only"
          onClick={() => onMove(index - 1, 'up')}
        >
          Subir exercício {index + 1}
        </button>
      ) : null}
      {index < count - 1 ? (
        <button
          type="button"
          data-sr-move="down"
          tabIndex={-1}
          className="sr-only"
          onClick={() => onMove(index + 1, 'down')}
        >
          Descer exercício {index + 1}
        </button>
      ) : null}
    </>
  );
}
