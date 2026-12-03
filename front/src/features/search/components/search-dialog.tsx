'use client';

import { Search } from 'lucide-react';
import { useEffect, useId, useRef, type ReactElement } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { GlobalSearch } from '../hooks/use-global-search';
import { SEARCH_MAX_LENGTH } from '../utils/search-term';
import { SearchResultList, searchOptionId } from './search-result-list';
import { SearchStatus } from './search-status';

type SearchDialogProps = {
  search: GlobalSearch;
};

export function SearchDialog({ search }: SearchDialogProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const hasItems = search.groups.length > 0;
  const { activeKey } = search;

  // Com as setas, a opção ativa pode estar fora da área visível do painel.
  useEffect(() => {
    if (activeKey === undefined) return;
    document
      .getElementById(searchOptionId(listId, activeKey))
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeKey, listId]);

  return (
    <Dialog
      open={search.isOpen}
      onClose={search.close}
      title="Buscar"
      icon={Search}
      initialFocusRef={inputRef}
    >
      <Input
        ref={inputRef}
        icon={Search}
        type="text"
        enterKeyHint="search"
        role="combobox"
        aria-label="Buscar"
        aria-expanded={hasItems}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          activeKey === undefined ? undefined : searchOptionId(listId, activeKey)
        }
        placeholder="Buscar…"
        autoComplete="off"
        maxLength={SEARCH_MAX_LENGTH}
        value={search.term}
        onChange={(event) => search.changeTerm(event.target.value)}
        onKeyDown={search.handleKeyDown}
      />
      <SearchStatus
        hasItems={hasItems}
        isLoading={search.isLoading}
        error={search.error}
        isTermShort={search.isTermShort}
        isTermEmpty={search.term.trim() === ''}
      />
      <SearchResultList
        listId={listId}
        groups={search.groups}
        activeKey={activeKey}
        onActivate={search.activate}
        onSelect={search.select}
      />
    </Dialog>
  );
}
