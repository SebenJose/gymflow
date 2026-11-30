import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type RefObject } from 'react';

export const MOBILE_MENU_ID = 'mobile-menu';

// Mesmo ponto em que o Tailwind passa a usar a variante md: (sidebar fixa vira estática).
const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

export type MobileMenu = {
  isOpen: boolean;
  buttonRef: RefObject<HTMLButtonElement | null>;
  panelRef: RefObject<HTMLElement | null>;
  open: () => void;
  close: () => void;
};

/**
 * Estado do drawer mobile. Guarda o pathname em que o menu foi aberto; o estado é descartado
 * ao navegar (inclusive voltar ou avançar do navegador), então voltar à rota não reabre o menu.
 * O descarte acontece durante o render, sem effect. Também devolve o foco: para o painel ao
 * abrir e para o botão que abriu ao fechar.
 */
export function useMobileMenu(): MobileMenu {
  const pathname = usePathname();
  const [openedPathname, setOpenedPathname] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const wasOpenRef = useRef(false);

  if (openedPathname !== null && openedPathname !== pathname) setOpenedPathname(null);

  const isOpen = openedPathname === pathname;

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') setOpenedPathname(null);
    }
    window.addEventListener('keydown', handleKeyDown);
    return (): void => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_MEDIA_QUERY);
    function handleMediaChange(event: MediaQueryListEvent): void {
      if (event.matches) setOpenedPathname(null);
    }
    media.addEventListener('change', handleMediaChange);
    return (): void => media.removeEventListener('change', handleMediaChange);
  }, []);

  // Sem isso o backdrop (fixed) repassa a rolagem para a página atrás do drawer.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return (): void => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Roda depois do commit, quando o inert da coluna de conteúdo já foi removido.
  useEffect(() => {
    if (isOpen) {
      panelRef.current?.focus();
    } else if (wasOpenRef.current) {
      buttonRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  return {
    isOpen,
    buttonRef,
    panelRef,
    open: (): void => setOpenedPathname(pathname),
    close: (): void => setOpenedPathname(null),
  };
}
