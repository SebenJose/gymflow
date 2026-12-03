'use client';

import { useEffect } from 'react';

const SHORTCUT_KEY = 'k';

/** ⌘K (Mac) ou Ctrl+K (demais) abre a busca de qualquer tela. */
export function useSearchShortcut(onOpen: () => void): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== SHORTCUT_KEY) return;
      event.preventDefault();
      onOpen();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpen]);
}
