import type { ReactElement } from 'react';

type SearchStatusProps = {
  hasItems: boolean;
  isLoading: boolean;
  error: string | undefined;
  isTermShort: boolean;
  isTermEmpty: boolean;
};

// Linha de estado abaixo do campo; anunciada aos leitores de tela.
function statusText({
  hasItems,
  isLoading,
  error,
  isTermShort,
  isTermEmpty,
}: SearchStatusProps): string | undefined {
  if (error !== undefined) return error;
  if (isLoading) return 'Buscando…';
  if (isTermEmpty) return 'Busque por páginas, fichas, aulas, planos e pessoas.';
  if (isTermShort && !hasItems) return 'Digite ao menos 2 caracteres.';
  if (!hasItems) return 'Nada encontrado.';
  return undefined;
}

export function SearchStatus(props: SearchStatusProps): ReactElement {
  const text = statusText(props);
  return (
    <p
      role="status"
      className={props.error === undefined ? 'text-sm text-muted' : 'text-sm text-danger'}
    >
      {text}
    </p>
  );
}
