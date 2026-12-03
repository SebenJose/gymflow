import type { SearchResult, SearchResultType } from '../search-result.js';

export class SearchResultDto {
  readonly type: SearchResultType;
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;

  constructor(result: SearchResult) {
    this.type = result.type;
    this.id = result.id;
    this.title = result.title;
    this.subtitle = result.subtitle;
  }
}

export class SearchResponseDto {
  readonly results: SearchResultDto[];

  constructor(results: readonly SearchResult[]) {
    this.results = results.map((result) => new SearchResultDto(result));
  }
}
