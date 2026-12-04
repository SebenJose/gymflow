import { z } from 'zod';

// Limites espelham o DTO da API (unit-constraints.ts).
const UNIT_NAME_MAX_LENGTH = 80;
const UNIT_ADDRESS_MAX_LENGTH = 200;

const NAME_REQUIRED_MESSAGE = 'Informe o nome da unidade.';
const NAME_TOO_LONG_MESSAGE = `O nome deve ter no máximo ${UNIT_NAME_MAX_LENGTH} caracteres.`;
const ADDRESS_TOO_LONG_MESSAGE = `O endereço deve ter no máximo ${UNIT_ADDRESS_MAX_LENGTH} caracteres.`;
const DEFAULT_MUST_BE_ACTIVE_MESSAGE = 'A unidade padrão não pode ser desativada.';

export const unitFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, NAME_REQUIRED_MESSAGE)
      .max(UNIT_NAME_MAX_LENGTH, NAME_TOO_LONG_MESSAGE),
    // Vazio remove o endereço.
    address: z.string().trim().max(UNIT_ADDRESS_MAX_LENGTH, ADDRESS_TOO_LONG_MESSAGE),
    isActive: z.boolean(),
    isDefault: z.boolean(),
  })
  // Mesma regra da API: a padrão fica sempre ativa.
  .refine((values) => values.isActive || !values.isDefault, {
    message: DEFAULT_MUST_BE_ACTIVE_MESSAGE,
    path: ['isActive'],
  });

export type UnitFormValues = z.infer<typeof unitFormSchema>;

export const UNIT_FORM_DEFAULT_VALUES: UnitFormValues = {
  name: '',
  address: '',
  isActive: true,
  isDefault: false,
};
