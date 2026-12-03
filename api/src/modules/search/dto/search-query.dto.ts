import { Transform, type TransformFnParams } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export const SEARCH_TERM_MIN_LENGTH = 2;
export const SEARCH_TERM_MAX_LENGTH = 80;
const LENGTH_MESSAGE = `A busca deve ter entre ${SEARCH_TERM_MIN_LENGTH} e ${SEARCH_TERM_MAX_LENGTH} caracteres`;

function trim({ value }: TransformFnParams): unknown {
  const raw: unknown = value;
  return typeof raw === 'string' ? raw.trim() : raw;
}

export class SearchQueryDto {
  /** Nome, e-mail ou parte do título; para o admin, também o CPF completo (com ou sem máscara). */
  @Transform(trim)
  @IsString({ message: LENGTH_MESSAGE })
  @Length(SEARCH_TERM_MIN_LENGTH, SEARCH_TERM_MAX_LENGTH, { message: LENGTH_MESSAGE })
  q: string;
}
