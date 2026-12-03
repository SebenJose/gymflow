/** O que a busca global encontra; o front decide o ícone e o link de cada tipo. */
export enum SearchResultType {
  Student = 'student',
  User = 'user',
  Workout = 'workout',
  Class = 'class',
  Plan = 'plan',
  Unit = 'unit',
}

export type SearchResult = {
  type: SearchResultType;
  id: string;
  title: string;
  subtitle: string;
};
