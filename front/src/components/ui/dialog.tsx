'use client';

import { X, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  useEffect,
  useId,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import { BodyPortal } from './body-portal';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');
const MOTION_DURATION_S = 0.18;
const MOTION_SCALE_FROM = 0.96;

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  icon?: LucideIcon | undefined;
  // Elemento que recebe o foco ao abrir (ex.: o campo de busca); sem ele, o próprio painel.
  initialFocusRef?: RefObject<HTMLElement | null> | undefined;
};

// Mantém o Tab preso dentro do diálogo e fecha com Esc.
function handlePanelKeyDown(event: KeyboardEvent<HTMLElement>, onClose: () => void): void {
  if (event.key === 'Escape') {
    onClose();
    return;
  }
  if (event.key !== 'Tab') return;

  const panel = event.currentTarget;
  const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!first || !last) {
    event.preventDefault();
    return;
  }

  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === panel)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

// Foco que sai para o body (ex.: botão focado foi desabilitado) faria o Esc e o Tab pararem de funcionar.
// Perda de foco da janela ou da aba também chega sem relatedTarget, mas aí o foco deve ficar como está.
function keepFocusInPanel(event: FocusEvent<HTMLElement>): void {
  if (event.relatedTarget === null && document.hasFocus()) event.currentTarget.focus();
}

export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  icon: Icon,
  initialFocusRef,
}: DialogProps): ReactElement {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  // Foco vai para o painel ao abrir e volta para quem o abriu ao fechar.
  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    (initialFocusRef?.current ?? panelRef.current)?.focus();
    return () => {
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open, initialFocusRef]);

  // Remover um elemento focado não dispara blur: a checagem após cada render cobre esse caso.
  useEffect(() => {
    if (open && document.activeElement === document.body) panelRef.current?.focus();
  });

  return (
    <BodyPortal>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="dialog-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATION_S }}
            onClick={onClose}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[480px] flex-col gap-6 overflow-y-auto rounded-[20px] border border-border bg-surface p-7 shadow-2xl outline-none"
              initial={{ opacity: 0, scale: MOTION_SCALE_FROM }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: MOTION_SCALE_FROM }}
              transition={{ duration: MOTION_DURATION_S }}
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => handlePanelKeyDown(event, onClose)}
              onBlur={keepFocusInPanel}
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  {Icon ? (
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-primary/15">
                      <Icon aria-hidden="true" className="size-5 text-primary" />
                    </span>
                  ) : null}
                  <button
                    type="button"
                    aria-label="Fechar"
                    onClick={onClose}
                    className="ml-auto rounded-[10px] p-1.5 text-muted transition-colors hover:text-foreground"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </div>
                <h2 id={titleId} className="text-xl font-semibold tracking-tight text-foreground">
                  {title}
                </h2>
              </div>
              <div className="flex flex-col gap-4 text-[15px] text-muted">{children}</div>
              {footer ? <div className="flex gap-3">{footer}</div> : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </BodyPortal>
  );
}
