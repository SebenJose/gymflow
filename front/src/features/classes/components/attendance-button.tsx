import type { ReactElement } from 'react';

const BASE_CLASSES =
  'inline-flex h-8 cursor-pointer items-center rounded-[8px] px-3 text-[13px] font-medium transition-colors disabled:cursor-not-allowed aria-disabled:cursor-not-allowed';
const IDLE_CLASSES = 'text-muted hover:bg-surface-2 hover:text-foreground';

type AttendanceButtonProps = {
  label: string;
  isPressed: boolean;
  pressedClasses: string;
  isDisabled: boolean;
  onClick: () => void;
};

// Botão de presença com estado: `aria-pressed` diz qual opção está marcada; clicar na marcada não faz nada.
export function AttendanceButton({
  label,
  isPressed,
  pressedClasses,
  isDisabled,
  onClick,
}: AttendanceButtonProps): ReactElement {
  return (
    <button
      type="button"
      aria-pressed={isPressed}
      aria-disabled={isDisabled || undefined}
      onClick={() => {
        if (!isDisabled && !isPressed) onClick();
      }}
      className={`${BASE_CLASSES} ${isPressed ? pressedClasses : IDLE_CLASSES}`}
    >
      {label}
    </button>
  );
}
