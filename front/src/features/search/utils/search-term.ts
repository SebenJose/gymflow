/** A API pede de 2 a 80 caracteres; abaixo de 2 só as páginas do menu são filtradas. */
export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_MAX_LENGTH = 80;

export function canSearchApi(term: string): boolean {
  return term.trim().length >= SEARCH_MIN_LENGTH;
}

/** Sem acento e em minúsculas: "Histórico" e "historico" se encontram. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Próximo índice ao usar as setas, dando a volta nas pontas; lista vazia fica em 0. */
export function moveIndex(current: number, delta: number, length: number): number {
  if (length === 0) return 0;
  return (((current + delta) % length) + length) % length;
}
