import { useSyncExternalStore } from 'react';

// Mesmo ponto em que o Tailwind passa a usar a variante md: (sidebar fixa vira estática).
export const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(DESKTOP_MEDIA_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/**
 * Se a tela está no layout desktop. Serve para montar uma única vez o que aparece em só um dos
 * cabeçalhos (o sino consulta a API sozinho: dois montados fariam o dobro de requisições).
 */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_MEDIA_QUERY).matches,
    () => true,
  );
}
