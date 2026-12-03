import { z } from 'zod';
import { isValidCpf } from '../utils/cpf';
import { formatCpf, formatPhone, onlyDigits } from '../utils/masks';
import type { Profile, ProfileUpdate } from './profile-schema';

const NAME_MAX_LENGTH = 120;
const PHONE_DIGITS = /^\d{10,11}$/;

const NAME_REQUIRED_MESSAGE = 'Informe seu nome.';
const NAME_TOO_LONG_MESSAGE = `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`;
const PHONE_MESSAGE = 'Informe um telefone com DDD (10 ou 11 dígitos).';
const CPF_MESSAGE = 'CPF inválido.';

// Campos vazios são permitidos: telefone e nascimento são opcionais, e o CPF pode ficar para depois.
// A faixa de idade é conferida pela API, que conhece o "hoje" da academia.
export const personalDataSchema = z.object({
  name: z.string().trim().min(1, NAME_REQUIRED_MESSAGE).max(NAME_MAX_LENGTH, NAME_TOO_LONG_MESSAGE),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || PHONE_DIGITS.test(onlyDigits(value)), PHONE_MESSAGE),
  birthDate: z.string(),
  cpf: z
    .string()
    .trim()
    .refine((value) => value === '' || isValidCpf(onlyDigits(value)), CPF_MESSAGE),
});

export type PersonalDataValues = z.infer<typeof personalDataSchema>;

export function toPersonalDataValues(profile: Profile): PersonalDataValues {
  return {
    name: profile.name,
    phone: profile.phone === null ? '' : formatPhone(profile.phone),
    birthDate: profile.birthDate ?? '',
    cpf: profile.cpf === null ? '' : formatCpf(profile.cpf),
  };
}

function emptyToNull(value: string): string | null {
  return value === '' ? null : value;
}

// Só o que mudou vai no PATCH. Nada mudou: undefined (não há requisição). O CPF só é enviado
// enquanto o perfil não tem um: depois de salvo, o campo fica só para leitura.
export function toPersonalDataUpdate(
  values: PersonalDataValues,
  profile: Profile,
): ProfileUpdate | undefined {
  const update: ProfileUpdate = {};
  const phone = emptyToNull(onlyDigits(values.phone));
  const birthDate = emptyToNull(values.birthDate);
  const cpf = onlyDigits(values.cpf);

  if (values.name !== profile.name) update.name = values.name;
  if (phone !== profile.phone) update.phone = phone;
  if (birthDate !== profile.birthDate) update.birthDate = birthDate;
  if (profile.cpf === null && cpf !== '') update.cpf = cpf;

  return Object.keys(update).length === 0 ? undefined : update;
}
