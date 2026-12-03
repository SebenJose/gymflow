// Ordem a gravar: a das linhas do formulário. Exercícios do servidor que o formulário não conhece
// (incluídos por outra pessoa durante a edição) vão para o fim, porque a API exige a lista completa.
export function nextExerciseOrder(
  rowIds: readonly string[],
  serverOrder: readonly string[],
): string[] {
  const inRows = new Set(rowIds);
  return [...rowIds, ...serverOrder.filter((id) => !inRows.has(id))];
}

export function isSameOrder(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}
