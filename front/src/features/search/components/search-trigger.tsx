import { Search } from 'lucide-react';
import type { ReactElement } from 'react';

type SearchTriggerProps = {
  onOpen: () => void;
};

// Campo "Buscar…" do cabeçalho, como no protótipo; abre a busca (o mesmo que ⌘K).
export function SearchTrigger({ onOpen }: SearchTriggerProps): ReactElement {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-keyshortcuts="Meta+K Control+K"
      className="flex h-10 w-[260px] cursor-pointer items-center gap-2.5 rounded-[10px] border border-border bg-surface px-3 text-sm text-muted transition-colors hover:border-border-strong"
    >
      <Search aria-hidden="true" className="size-4" />
      <span className="flex-1 text-left">Buscar…</span>
      <kbd className="rounded-md border border-border px-1.5 py-0.5 font-sans text-[11px]">⌘K</kbd>
    </button>
  );
}
