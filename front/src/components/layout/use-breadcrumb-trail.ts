import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useBreadcrumbStore, type BreadcrumbItem } from '@/stores/breadcrumb-store';

/**
 * Define os níveis da trilha abaixo do item do menu enquanto a página estiver montada.
 * Com `undefined` (dados ainda carregando), o shell mostra só o título do item do menu.
 */
export function useBreadcrumbTrail(items: readonly BreadcrumbItem[] | undefined): void {
  const pathname = usePathname();
  const setTrail = useBreadcrumbStore((state) => state.setTrail);
  const clearTrail = useBreadcrumbStore((state) => state.clearTrail);
  // A página cria um array novo a cada render; só uma mudança de conteúdo regrava o store.
  const key = items === undefined ? undefined : JSON.stringify(items);
  const latestItems = useRef(items);

  // Declarado antes: roda primeiro e deixa a versão atual pronta para o efeito abaixo.
  useEffect(() => {
    latestItems.current = items;
  });

  useEffect(() => {
    const current = latestItems.current;
    if (key === undefined || current === undefined) return;
    setTrail(pathname, current);
    return (): void => clearTrail(pathname);
  }, [key, pathname, setTrail, clearTrail]);
}

/** Trilha da rota atual, ou vazia quando a página não definiu níveis. */
export function useCurrentBreadcrumbTrail(): readonly BreadcrumbItem[] {
  const pathname = usePathname();
  const trailPathname = useBreadcrumbStore((state) => state.pathname);
  const items = useBreadcrumbStore((state) => state.items);
  return trailPathname === pathname ? items : [];
}
