import { ChevronLeft, Menu } from 'lucide-react';
import type { ReactElement, ReactNode, RefObject } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { MOBILE_MENU_ID } from './use-mobile-menu';
import { useGoBack } from './use-go-back';

type MobileHeaderProps = {
  title: string | undefined;
  isMenuOpen: boolean;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  onMenuOpen: () => void;
  // Sino de notificações, antes do menu (só montado no layout mobile).
  notifications: ReactNode;
};

// Cabeçalho só do mobile: "‹ título" à esquerda e o menu à direita (o menu é o único caminho para
// as páginas fora da barra inferior, como Planos).
export function MobileHeader({
  title,
  isMenuOpen,
  menuButtonRef,
  onMenuOpen,
  notifications,
}: MobileHeaderProps): ReactElement {
  const goBack = useGoBack();

  return (
    <header className="flex items-center gap-3 px-5 py-2 md:hidden">
      <button
        type="button"
        onClick={goBack}
        aria-label="Voltar"
        className="-ml-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground"
      >
        <ChevronLeft aria-hidden className="size-[22px]" />
      </button>
      {title === undefined ? (
        <Skeleton className="h-4 w-40" />
      ) : (
        <p className="min-w-0 flex-1 truncate text-[17px] font-semibold text-foreground">{title}</p>
      )}
      {notifications}
      <button
        ref={menuButtonRef}
        type="button"
        onClick={onMenuOpen}
        aria-label="Abrir menu"
        aria-expanded={isMenuOpen}
        aria-controls={MOBILE_MENU_ID}
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border-strong text-foreground"
      >
        <Menu aria-hidden className="size-4" />
      </button>
    </header>
  );
}
