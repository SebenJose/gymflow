export type RowBox = { top: number; height: number };

// Linha sob o ponteiro durante o arraste: passa para a vizinha só depois do meio dela, para a
// linha não ficar pulando quando o ponteiro está perto da borda. Fora da lista, prende nas pontas.
export function dragTargetIndex(
  pointerY: number,
  rows: readonly RowBox[],
  current: number,
): number {
  let target = current;
  while (target > 0) {
    const above = rows[target - 1];
    if (above === undefined || pointerY >= above.top + above.height / 2) break;
    target -= 1;
  }
  while (target < rows.length - 1) {
    const below = rows[target + 1];
    if (below === undefined || pointerY <= below.top + below.height / 2) break;
    target += 1;
  }
  return target;
}
