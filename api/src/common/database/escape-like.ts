/** `%`, `_` e `\` digitados pelo usuário valem como texto, não como curinga do LIKE. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (character) => `\\${character}`);
}

/** Padrão de `ILIKE` para "contém o texto", já escapado. */
export function containsPattern(text: string): string {
  return `%${escapeLike(text)}%`;
}
