import { applyDecorators } from '@nestjs/common';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';
import { PlanStatus } from '../plan-status.js';
import { PLAN_BENEFIT_MAX_LENGTH, PLAN_MAX_BENEFITS } from './plan-constraints.js';

// Validações de status, benefícios e destaque, iguais no cadastro e na edição.

export function IsPlanStatus(): PropertyDecorator {
  return IsEnum(PlanStatus, { message: 'O status deve ser draft, active ou inactive' });
}

export function IsPlanBenefits(): PropertyDecorator {
  return applyDecorators(
    IsArray({ message: 'Os benefícios devem ser uma lista' }),
    ArrayMaxSize(PLAN_MAX_BENEFITS, {
      message: `Informe no máximo ${PLAN_MAX_BENEFITS} benefícios`,
    }),
    IsString({ each: true, message: 'Cada benefício deve ser um texto' }),
    IsNotEmpty({ each: true, message: 'Os benefícios não podem ficar vazios' }),
    MaxLength(PLAN_BENEFIT_MAX_LENGTH, {
      each: true,
      message: `Cada benefício deve ter no máximo ${PLAN_BENEFIT_MAX_LENGTH} caracteres`,
    }),
  );
}

export function IsFeaturedFlag(): PropertyDecorator {
  return IsBoolean({ message: 'isFeatured deve ser verdadeiro ou falso' });
}
