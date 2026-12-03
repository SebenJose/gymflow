import { IsOptional, IsUUID } from 'class-validator';

/** O resumo respeita unidade e plano; busca e aba não mudam os cartões. */
export class SummarySubscriptionsDto {
  @IsOptional()
  @IsUUID('all', { message: 'Informe um plano válido' })
  planId?: string;

  @IsOptional()
  @IsUUID('all', { message: 'Informe uma unidade válida' })
  unitId?: string;
}
