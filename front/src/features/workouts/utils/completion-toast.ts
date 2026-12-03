/** Texto do toast ao concluir um exercício: "Faltam 5 exercícios", ou o fim da ficha. */
export function describeRemaining(remaining: number): string {
  if (remaining <= 0) return 'Ficha concluída. Bom treino!';
  return remaining === 1 ? 'Falta 1 exercício' : `Faltam ${remaining} exercícios`;
}
