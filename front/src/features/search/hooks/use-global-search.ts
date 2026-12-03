'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState, type KeyboardEvent } from 'react';
import type { UserRole } from '@/lib/roles';
import {
  groupSearchItems,
  matchPages,
  toSearchItems,
  type SearchGroup,
  type SearchItem,
  type SearchPage,
} from '../utils/search-items';
import { canSearchApi, moveIndex } from '../utils/search-term';
import { useSearchResults } from './use-search-results';
import { useSearchShortcut } from './use-search-shortcut';

export type GlobalSearch = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  term: string;
  changeTerm: (term: string) => void;
  groups: SearchGroup[];
  activeKey: string | undefined;
  activate: (key: string) => void;
  select: (item: SearchItem) => void;
  handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  isLoading: boolean;
  error: string | undefined;
  // Termo curto demais para a API: só as páginas do menu aparecem.
  isTermShort: boolean;
};

const STEP_BY_KEY: Partial<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };

export function useGlobalSearch(role: UserRole, pages: readonly SearchPage[]): GlobalSearch {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [term, setTerm] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const search = useSearchResults(term);

  const items = useMemo(
    () => [...matchPages(pages, term), ...toSearchItems(search.results, role)],
    [pages, term, search.results, role],
  );
  // A ordem de navegação pelas setas é a mesma da tela (por grupo).
  const groups = useMemo(() => groupSearchItems(items), [items]);
  const ordered = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  const open = useCallback((): void => {
    setTerm('');
    setActiveIndex(0);
    setIsOpen(true);
  }, []);
  const close = useCallback((): void => setIsOpen(false), []);
  useSearchShortcut(open);

  function select(item: SearchItem): void {
    setIsOpen(false);
    router.push(item.href);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    const step = STEP_BY_KEY[event.key];
    if (step !== undefined) {
      event.preventDefault();
      setActiveIndex((current) => moveIndex(current, step, ordered.length));
      return;
    }
    const active = ordered[activeIndex];
    if (event.key === 'Enter' && active !== undefined) {
      event.preventDefault();
      select(active);
    }
  }

  return {
    isOpen,
    open,
    close,
    term,
    changeTerm: (value) => {
      setTerm(value);
      setActiveIndex(0);
    },
    groups,
    activeKey: ordered[activeIndex]?.key,
    activate: (key) =>
      setActiveIndex(
        Math.max(
          0,
          ordered.findIndex((item) => item.key === key),
        ),
      ),
    select,
    handleKeyDown,
    isLoading: search.isLoading,
    error: search.error,
    isTermShort: !canSearchApi(term),
  };
}
