import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { QuerySubscriptionsDto } from './query-subscriptions.dto.js';

export const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

/** Filtros da lista mais a página pedida (começa em 1). */
export class PageSubscriptionsDto extends QuerySubscriptionsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'A página deve ser um número inteiro' })
  @Min(1, { message: 'A página deve ser no mínimo 1' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'O tamanho da página deve ser um número inteiro' })
  @Min(1, { message: 'O tamanho da página deve ser no mínimo 1' })
  @Max(MAX_PAGE_SIZE, { message: `O tamanho da página deve ser no máximo ${MAX_PAGE_SIZE}` })
  pageSize?: number;
}
