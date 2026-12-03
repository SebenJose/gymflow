import { IsUUID } from 'class-validator';

export class ChangePlanDto {
  @IsUUID('all', { message: 'Informe um plano válido' })
  planId: string;
}
