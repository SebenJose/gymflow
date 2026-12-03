import { api } from '@/lib/api-client';
import { searchResponseSchema, type SearchResult } from '../schemas/search-schema';

/** O que o usuário logado pode encontrar; a API decide pelo papel. */
export async function searchEverything(term: string): Promise<SearchResult[]> {
  const { results } = await api.get('/search', searchResponseSchema, { q: term });
  return results;
}
