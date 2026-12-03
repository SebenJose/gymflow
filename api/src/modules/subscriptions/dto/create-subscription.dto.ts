import { IsOptional, IsUUID } from 'class-validator';

export class CreateSubscriptionDto {
  @IsUUID('all', { message: 'Informe um plano válido' })
  planId: string;

  /** Ausente: a matrícula fica na unidade padrão. */
  @IsOptional()
  @IsUUID('all', { message: 'Informe uma unidade válida' })
  unitId?: string;
}
