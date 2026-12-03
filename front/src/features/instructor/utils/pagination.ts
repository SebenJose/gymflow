export type Page<T> = {
  items: T[];
  page: number;
  pageCount: number;
  // Posições (1 a N) do primeiro e do último item mostrados; 0 sem itens.
  from: number;
  to: number;
  total: number;
};

/** Página pedida, limitada às que existem: a lista pode ter encolhido com um filtro. */
export function paginate<T>(items: readonly T[], page: number, pageSize: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  const pageItems = items.slice(start, start + pageSize);
  return {
    items: pageItems,
    page: current,
    pageCount,
    from: pageItems.length === 0 ? 0 : start + 1,
    to: start + pageItems.length,
    total: items.length,
  };
}
