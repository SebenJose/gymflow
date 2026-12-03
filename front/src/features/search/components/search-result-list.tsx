import {
  ArrowRight,
  Building2,
  CalendarDays,
  CreditCard,
  Dumbbell,
  type LucideIcon,
  User,
  UserCog,
} from 'lucide-react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { SearchGroup, SearchItem, SearchItemKind } from '../utils/search-items';

const KIND_ICONS: Record<SearchItemKind, LucideIcon> = {
  page: ArrowRight,
  student: User,
  user: UserCog,
  workout: Dumbbell,
  class: CalendarDays,
  plan: CreditCard,
  unit: Building2,
};

type SearchResultListProps = {
  listId: string;
  groups: readonly SearchGroup[];
  activeKey: string | undefined;
  onActivate: (key: string) => void;
  onSelect: (item: SearchItem) => void;
};

/** Id do elemento de cada opção, para o `aria-activedescendant` do campo. */
export function searchOptionId(listId: string, key: string): string {
  return `${listId}-${key.replace(/[^\w-]/g, '-')}`;
}

export function SearchResultList({
  listId,
  groups,
  activeKey,
  onActivate,
  onSelect,
}: SearchResultListProps): ReactElement {
  return (
    <div
      id={listId}
      role="listbox"
      aria-label="Resultados da busca"
      className="flex flex-col gap-3"
    >
      {groups.map((group) => (
        <div key={group.kind} role="group" aria-label={group.label} className="flex flex-col gap-1">
          <p aria-hidden="true" className="px-2 text-xs font-semibold text-muted uppercase">
            {group.label}
          </p>
          {group.items.map((item) => {
            const Icon = KIND_ICONS[item.kind];
            const isActive = item.key === activeKey;
            return (
              <div
                key={item.key}
                id={searchOptionId(listId, item.key)}
                role="option"
                aria-selected={isActive}
                onMouseMove={() => onActivate(item.key)}
                onClick={() => onSelect(item)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-[10px] px-2 py-2',
                  isActive && 'bg-surface-2',
                )}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-section">
                  <Icon aria-hidden="true" className="size-4 text-primary" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {item.title}
                  </span>
                  <span className="block truncate text-[13px] text-muted">{item.subtitle}</span>
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
