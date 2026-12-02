const PAIR_SEPARATOR = ';';
const NAME_VALUE_SEPARATOR = '=';

/**
 * Lê um cookie do cabeçalho `Cookie` (`a=1; b=2`). Devolve o primeiro valor com esse nome,
 * decodificado como o `res.cookie` do Express o codifica, ou `undefined` se faltar ou vier
 * vazio ou malformado. Evita depender do `cookie-parser` só para ler um cookie.
 */
export function readCookie(header: string | undefined, name: string): string | undefined {
  if (header === undefined) {
    return undefined;
  }
  for (const pair of header.split(PAIR_SEPARATOR)) {
    const separatorIndex = pair.indexOf(NAME_VALUE_SEPARATOR);
    if (separatorIndex === -1 || pair.slice(0, separatorIndex).trim() !== name) {
      continue;
    }
    return decode(unquote(pair.slice(separatorIndex + 1).trim()));
  }
  return undefined;
}

function unquote(value: string): string {
  return value.length >= 2 && value.startsWith('"') && value.endsWith('"')
    ? value.slice(1, -1)
    : value;
}

function decode(value: string): string | undefined {
  if (value === '') {
    return undefined;
  }
  try {
    return decodeURIComponent(value);
  } catch {
    // Codificação percentual inválida: trata como cookie ausente, sem derrubar a requisição.
    return undefined;
  }
}
