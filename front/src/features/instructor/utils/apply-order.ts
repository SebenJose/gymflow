/**
 * Itens na ordem dos ids. Ids que sumiram da lista (ficha excluída) são ignorados, e itens que a
 * ordem não conhece (ficha nova) vão para o fim, na ordem em que vieram.
 */
export function applyOrder<T extends { id: string }>(
  items: readonly T[],
  order: readonly string[] | undefined,
): readonly T[] {
  if (order === undefined) return items;
  const byId = new Map(items.map((item) => [item.id, item]));
  const ordered = order.flatMap((id) => {
    const item = byId.get(id);
    return item === undefined ? [] : [item];
  });
  const known = new Set(order);
  return [...ordered, ...items.filter((item) => !known.has(item.id))];
}

/** Só os ids que ainda estão na lista, na mesma ordem. */
export function keepExisting(
  ids: readonly string[],
  items: readonly { id: string }[],
): readonly string[] {
  const existing = new Set(items.map((item) => item.id));
  return ids.filter((id) => existing.has(id));
}

/** Cópia da lista com o item de `from` levado para `to`. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}
