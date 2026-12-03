import { useState } from 'react';
import { useLogout } from './use-logout';

export type LogoutConfirmation = {
  isOpen: boolean;
  isLoggingOut: boolean;
  open: () => void;
  close: () => void;
  confirm: () => void;
};

// Sair passa por uma confirmação: um clique sem querer no ícone não derruba a sessão.
export function useLogoutConfirmation(): LogoutConfirmation {
  const logout = useLogout();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  return {
    isOpen,
    isLoggingOut,
    open: (): void => setIsOpen(true),
    close: (): void => {
      if (!isLoggingOut) setIsOpen(false);
    },
    confirm: (): void => {
      if (isLoggingOut) return;
      setIsLoggingOut(true);
      void logout();
    },
  };
}
