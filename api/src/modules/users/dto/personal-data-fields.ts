import { applyDecorators } from '@nestjs/common';
import { Transform, type TransformFnParams } from 'class-transformer';
import { IsOptional, Matches, ValidateBy, ValidateIf } from 'class-validator';
import { IsCpf, normalizeCpf } from '../../../common/validation/cpf.js';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';
import { USER_PHONE_PATTERN } from './user-constraints.js';

const PHONE_MESSAGE = 'Informe um telefone com DDD (10 ou 11 dígitos)';
export const BIRTH_DATE_MESSAGE = 'Informe uma data de nascimento válida';
const CPF_MESSAGE = 'CPF inválido';
const PHONE_MASK_CHARACTERS = /[\s()-]/g;

/*
 * Campos pessoais aceitos em `PATCH /users/me`, `POST /users` e `PATCH /users/:id`, com as
 * mesmas regras e mensagens. A faixa de idade depende de "hoje" e fica no service (Clock).
 */

/** Telefone opcional (`null` apaga). Parênteses, espaços e hífen da máscara são descartados. */
export const PhoneField = (): PropertyDecorator =>
  applyDecorators(
    IsOptional(),
    Transform(stripPhoneMask),
    Matches(USER_PHONE_PATTERN, { message: PHONE_MESSAGE }),
  );

/** Data de nascimento opcional (`null` apaga), `YYYY-MM-DD` e existente no calendário. */
export const BirthDateField = (): PropertyDecorator =>
  applyDecorators(
    IsOptional(),
    ValidateBy({
      name: 'isCalendarDate',
      validator: {
        validate: (value): boolean => isCalendarDate(value),
        defaultMessage: (): string => BIRTH_DATE_MESSAGE,
      },
    }),
  );

/** CPF opcional, com ou sem máscara; `null` é recusado (não há como apagar o CPF). */
export const CpfField = (): PropertyDecorator =>
  applyDecorators(
    ValidateIf((_dto: object, value: unknown) => value !== undefined),
    Transform(({ value }: TransformFnParams): unknown => normalizeCpf(value)),
    IsCpf({ message: CPF_MESSAGE }),
  );

function stripPhoneMask({ value }: TransformFnParams): unknown {
  const raw: unknown = value;
  return typeof raw === 'string' ? raw.replace(PHONE_MASK_CHARACTERS, '') : raw;
}

/** `YYYY-MM-DD` que existe de fato (recusa 2024-02-30). */
function isCalendarDate(value: unknown): boolean {
  if (typeof value !== 'string' || !ISO_DATE_PATTERN.test(value)) {
    return false;
  }
  return new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
}
