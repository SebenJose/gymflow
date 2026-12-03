import { z } from 'zod';

export const SEARCH_RESULT_TYPES = ['student', 'user', 'workout', 'class', 'plan', 'unit'] as const;

export const searchResultSchema = z.object({
  type: z.enum(SEARCH_RESULT_TYPES),
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
});

export const searchResponseSchema = z.object({ results: z.array(searchResultSchema) });

export type SearchResult = z.infer<typeof searchResultSchema>;
export type SearchResultType = SearchResult['type'];
