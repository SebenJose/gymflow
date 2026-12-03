import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import {
  PLAN_DESCRIPTION_MAX_LENGTH,
  PLAN_MAX_DURATION_MONTHS,
  PLAN_NAME_MAX_LENGTH,
} from './plan-constraints.js';
import { IsFeaturedFlag, IsPlanBenefits, IsPlanStatus } from './plan-details-validation.js';
import type { PlanStatus } from '../plan-status.js';

export class CreatePlanDto {
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @MaxLength(PLAN_NAME_MAX_LENGTH, {
    message: `O nome deve ter no máximo ${PLAN_NAME_MAX_LENGTH} caracteres`,
  })
  name: string;

  @IsOptional()
  @IsString({ message: 'A descrição deve ser um texto' })
  @MaxLength(PLAN_DESCRIPTION_MAX_LENGTH, {
    message: `A descrição deve ter no máximo ${PLAN_DESCRIPTION_MAX_LENGTH} caracteres`,
  })
  description?: string;

  @IsInt({ message: 'A mensalidade deve ser um valor inteiro em centavos' })
  @Min(0, { message: 'A mensalidade não pode ser negativa' })
  monthlyPriceCents: number;

  @IsInt({ message: 'A duração deve ser um número inteiro de meses' })
  @Min(1, { message: 'A duração mínima é de 1 mês' })
  @Max(PLAN_MAX_DURATION_MONTHS, {
    message: `A duração máxima é de ${PLAN_MAX_DURATION_MONTHS} meses`,
  })
  durationMonths: number;

  /** Sem status, o plano é criado ativo, como antes do rascunho existir. */
  @IsOptional()
  @IsPlanStatus()
  status?: PlanStatus;

  @IsOptional()
  @IsPlanBenefits()
  benefits?: string[];

  /** Marcar um plano tira o destaque do anterior. */
  @IsOptional()
  @IsFeaturedFlag()
  isFeatured?: boolean;
}
