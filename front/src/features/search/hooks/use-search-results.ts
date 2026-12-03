'use client';

import { useEffect, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import type { SearchResult } from '../schemas/search-schema';
import { searchEverything } from '../services/search-service';
import { canSearchApi } from '../utils/search-term';

// Espera o usuário parar de digitar antes de consultar a API.
const DEBOUNCE_MS = 250;
const SEARCH_ERROR = 'Não foi possível buscar agora.';

export type SearchResultsState = {
  results: SearchResult[];
  isLoading: boolean;
  error: string | undefined;
};

type Answer = { term: string; results: SearchResult[]; error: string | undefined };

/** Resultados da API para o termo atual; respostas de termos antigos são descartadas. */
export function useSearchResults(term: string): SearchResultsState {
  const [answer, setAnswer] = useState<Answer>({ term: '', results: [], error: undefined });
  const shouldSearch = canSearchApi(term);

  useEffect(() => {
    if (!shouldSearch) return undefined;
    let isCurrent = true;
    const timer = setTimeout(() => {
      searchEverything(term.trim()).then(
        (results) => {
          if (isCurrent) setAnswer({ term, results, error: undefined });
        },
        (cause: unknown) => {
          if (isCurrent)
            setAnswer({ term, results: [], error: toErrorMessage(cause, SEARCH_ERROR) });
        },
      );
    }, DEBOUNCE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [term, shouldSearch]);

  const isAnswered = answer.term === term;
  return {
    results: shouldSearch && isAnswered ? answer.results : [],
    isLoading: shouldSearch && !isAnswered,
    error: shouldSearch && isAnswered ? answer.error : undefined,
  };
}
