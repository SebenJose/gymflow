// Ponto e vírgula: é o separador que o Excel em português abre sem configurar nada.
const SEPARATOR = ';';
const LINE_BREAK = '\r\n';
const NEEDS_QUOTES = /[";\n\r]/;
// Texto que começa assim vira fórmula no Excel e no LibreOffice (injeção de fórmula em CSV).
const FORMULA_START = /^[=+\-@\t\r]/;

export const CSV_MIME_TYPE = 'text/csv;charset=utf-8';

// Só texto é neutralizado: um número negativo continua número.
function cell(value: string | number): string {
  const text = typeof value === 'string' && FORMULA_START.test(value) ? `'${value}` : String(value);
  return NEEDS_QUOTES.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * Monta o CSV com cabeçalho; aspas só nas células que têm separador, aspas ou quebra de linha, e
 * apóstrofo antes de texto que o programa de planilha leria como fórmula.
 */
export function toCsv(
  header: readonly string[],
  rows: readonly (readonly (string | number)[])[],
): string {
  return [header, ...rows].map((row) => row.map(cell).join(SEPARATOR)).join(LINE_BREAK);
}
