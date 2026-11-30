import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';

const UNEXPECTED_LOAD_ERROR = 'Não foi possível carregar os dados.';

export type UseAsyncResult<T> = {
  data: T | undefined;
  error: ApiError | undefined;
  isLoading: boolean;
  reload: () => void;
};

type AsyncState<T> = Omit<UseAsyncResult<T>, 'reload'>;

/**
 * Carrega dados ao montar e sempre que `reload()` for chamado.
 *
 * Mudar um parâmetro usado por `load` (ex.: filtro, página, id) NÃO recarrega sozinho.
 * Nesse caso chame `reload()` no mesmo handler que atualiza o estado do parâmetro, antes de
 * qualquer `await`: assim a mudança e a nova carga são renderizadas juntas. Chamar `reload()`
 * depois de um `await`, em um setState separado, deixa a tela com o parâmetro novo e os dados antigos por um render.
 */
export function useAsync<T>(load: () => Promise<T>): UseAsyncResult<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: undefined,
    error: undefined,
    isLoading: true,
  });
  const [version, setVersion] = useState(0);
  // Guarda a última função de carga sem reexecutar o efeito a cada render do chamador.
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let isCurrent = true;

    loadRef.current().then(
      (data) => {
        if (isCurrent) setState({ data, error: undefined, isLoading: false });
      },
      (cause: unknown) => {
        if (!isCurrent) return;
        const error = cause instanceof ApiError ? cause : new ApiError(0, UNEXPECTED_LOAD_ERROR);
        setState((previous) => ({ ...previous, error, isLoading: false }));
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [version]);

  // O estado de carregamento é marcado aqui (evento), não dentro do efeito.
  const reload = useCallback((): void => {
    setState((previous) => ({ ...previous, error: undefined, isLoading: true }));
    setVersion((current) => current + 1);
  }, []);

  return { ...state, reload };
}
