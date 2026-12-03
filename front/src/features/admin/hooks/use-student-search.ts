'use client';

import { useEffect, useRef, useState } from 'react';
import type { SubscriptionQuery } from '../schemas/subscription-schema';
import { searchSubscriptions } from '../services/subscriptions-admin-service';
import { studentsOf, type StudentChoice } from '../utils/pending-invoices';

// Espera a pessoa parar de digitar; poucos resultados bastam para escolher um aluno.
const SEARCH_DELAY_MS = 300;
const RESULT_LIMIT = 6;

export type UseStudentSearchResult = {
  text: string;
  // undefined: nada buscado ainda (texto vazio) ou busca em andamento.
  results: StudentChoice[] | undefined;
  hasFailed: boolean;
  change: (text: string) => void;
  reset: () => void;
};

// Busca alunos com matrícula (qualquer situação) por nome ou CPF.
export function useStudentSearch(): UseStudentSearchResult {
  const [text, setText] = useState('');
  const [results, setResults] = useState<StudentChoice[] | undefined>(undefined);
  const [hasFailed, setHasFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Só a resposta da última busca vale: uma resposta atrasada não sobrescreve a mais nova.
  const latest = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = async (term: string, requestId: number): Promise<void> => {
    const query: SubscriptionQuery = { search: term, situation: 'all', planId: undefined };
    try {
      const page = await searchSubscriptions(query, 1, RESULT_LIMIT);
      if (requestId === latest.current) setResults(studentsOf(page.items));
    } catch {
      if (requestId === latest.current) setHasFailed(true);
    }
  };

  const change = (next: string): void => {
    setText(next);
    setResults(undefined);
    setHasFailed(false);
    clearTimeout(timer.current);
    latest.current += 1;
    const term = next.trim();
    if (term === '') return;
    const requestId = latest.current;
    timer.current = setTimeout(() => void search(term, requestId), SEARCH_DELAY_MS);
  };

  return { text, results, hasFailed, change, reset: () => change('') };
}
