import { Transform, type TransformFnParams } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { SubscriptionSituation } from '../subscription-situation.js';
import { SubscriptionStatus } from '../subscription-status.js';

const SEARCH_MAX_LENGTH = 100;

/** Apara a busca; só espaços conta como ausente. */
function trimToUndefined({ value }: TransformFnParams): unknown {
  const raw: unknown = value;
  if (typeof raw !== 'string') {
    return raw;
  }
  const trimmed = raw.trim();
  return trimmed === '' ? undefined : trimmed;
}

export class QuerySubscriptionsDto {
  @IsOptional()
  @IsEnum(SubscriptionStatus, {
    message: `A situação deve ser: ${Object.values(SubscriptionStatus).join(', ')}`,
  })
  status?: SubscriptionStatus;

  @IsOptional()
  @IsUUID('all', { message: 'Informe um aluno válido' })
  studentId?: string;

  @IsOptional()
  @IsUUID('all', { message: 'Informe um plano válido' })
  planId?: string;

  @IsOptional()
  @IsUUID('all', { message: 'Informe uma unidade válida' })
  unitId?: string;

  /** Situação derivada das mensalidades (abas da tela de matrículas). */
  @IsOptional()
  @IsEnum(SubscriptionSituation, {
    message: `A situação da matrícula deve ser: ${Object.values(SubscriptionSituation).join(', ')}`,
  })
  situation?: SubscriptionSituation;

  /** Parte do nome ou do e-mail do aluno, ou o começo do CPF (com ou sem máscara). */
  @IsOptional()
  @Transform(trimToUndefined)
  @IsString({ message: 'A busca deve ser um texto' })
  @MaxLength(SEARCH_MAX_LENGTH, {
    message: `A busca deve ter no máximo ${SEARCH_MAX_LENGTH} caracteres`,
  })
  search?: string;
}
