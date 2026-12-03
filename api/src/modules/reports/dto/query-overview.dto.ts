import { IsOptional, IsUUID } from 'class-validator';

/** Sem unidade, a Visão geral soma todas. */
export class QueryOverviewDto {
  @IsOptional()
  @IsUUID('all', { message: 'Informe uma unidade válida' })
  unitId?: string;
}
