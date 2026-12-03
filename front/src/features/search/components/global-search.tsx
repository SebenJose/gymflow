'use client';

import type { ReactElement } from 'react';
import type { UserRole } from '@/lib/roles';
import { useGlobalSearch } from '../hooks/use-global-search';
import type { SearchPage } from '../utils/search-items';
import { SearchDialog } from './search-dialog';
import { SearchTrigger } from './search-trigger';

type GlobalSearchProps = {
  role: UserRole;
  // Páginas do menu do papel; filtradas aqui mesmo, sem API.
  pages: readonly SearchPage[];
};

// Busca global ⌘K do cabeçalho: o campo que a abre e a janela de resultados.
export function GlobalSearch({ role, pages }: GlobalSearchProps): ReactElement {
  const search = useGlobalSearch(role, pages);
  return (
    <>
      <SearchTrigger onOpen={search.open} />
      <SearchDialog search={search} />
    </>
  );
}
