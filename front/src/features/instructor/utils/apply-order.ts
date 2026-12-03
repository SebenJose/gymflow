/** Itens na ordem dos ids; se a ordem não cobre exatamente os itens (lista recarregada), mantém a original. */
export function applyOrder<T extends { id: string }>(
  items: readonly T[],
  order: readonly string[] | undefined,
): readonly T[] {
  if (order === undefined || order.length !== items.length) return items;
  const byId = new Map(items.map((item) => [item.id, item]));
  const ordered = order.map((id) => byId.get(id));
  return ordered.every((item) => item !== undefined)
    ? ordered.filter((item) => item !== undefined)
    : items;
}

/** Cópia da lista com o item de `from` levado para `to`. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}
