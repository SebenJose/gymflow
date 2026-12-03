import type { UserRole } from '@/lib/roles';
import type { SearchResult, SearchResultType } from '../schemas/search-schema';
import { normalizeText } from './search-term';

/** Página do menu lateral que a busca pode abrir. */
export type SearchPage = { label: string; href: string };

export type SearchItemKind = SearchResultType | 'page';

export type SearchItem = {
  key: string;
  kind: SearchItemKind;
  title: string;
  subtitle: string;
  href: string;
};

export type SearchGroup = { kind: SearchItemKind; label: string; items: SearchItem[] };

const GROUP_LABELS: Record<SearchItemKind, string> = {
  page: 'Páginas',
  student: 'Alunos',
  user: 'Usuários',
  workout: 'Fichas',
  class: 'Aulas',
  plan: 'Planos',
  unit: 'Unidades',
};

const PAGE_SUBTITLE = 'Ir para a página';

// Para onde cada resultado leva, por papel. Sem destino (ex.: unidade, que ainda não tem tela),
// o resultado não aparece.
const DESTINATIONS: Record<UserRole, Partial<Record<SearchResultType, (id: string) => string>>> = {
  student: {
    workout: (id) => `/treinos/${encodeURIComponent(id)}`,
    class: () => '/aulas',
    plan: () => '/planos',
  },
  instructor: {
    student: (id) => `/instrutor/alunos/${encodeURIComponent(id)}`,
    workout: (id) => `/instrutor/fichas/${encodeURIComponent(id)}`,
    class: () => '/equipe/aulas',
  },
  admin: {
    user: () => '/admin/usuarios',
    plan: () => '/admin/planos',
    class: () => '/equipe/aulas',
  },
};

/** Páginas do menu cujo nome contém o termo (sem diferenciar acento nem maiúscula). */
export function matchPages(pages: readonly SearchPage[], term: string): SearchItem[] {
  const needle = normalizeText(term.trim());
  if (needle === '') return [];
  return pages
    .filter((page) => normalizeText(page.label).includes(needle))
    .map((page) => ({
      key: `page:${page.href}`,
      kind: 'page',
      title: page.label,
      subtitle: PAGE_SUBTITLE,
      href: page.href,
    }));
}

export function toSearchItems(results: readonly SearchResult[], role: UserRole): SearchItem[] {
  return results.flatMap((result) => {
    const destination = DESTINATIONS[role][result.type];
    if (destination === undefined) return [];
    return [
      {
        key: `${result.type}:${result.id}`,
        kind: result.type,
        title: result.title,
        subtitle: result.subtitle,
        href: destination(result.id),
      },
    ];
  });
}

/** Agrupa na ordem em que os itens chegam (páginas primeiro, depois a ordem da API). */
export function groupSearchItems(items: readonly SearchItem[]): SearchGroup[] {
  const groups = new Map<SearchItemKind, SearchItem[]>();
  for (const item of items) groups.set(item.kind, [...(groups.get(item.kind) ?? []), item]);
  return Array.from(groups, ([kind, groupItems]) => ({
    kind,
    label: GROUP_LABELS[kind],
    items: groupItems,
  }));
}
