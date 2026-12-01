import { type ValidationOptions, ValidateBy, buildMessage } from 'class-validator';

const MAX_BYTE_LENGTH = 'maxByteLength';

/** Verdadeiro quando o texto cabe em `max` bytes UTF-8. Não-texto falha. */
export function maxByteLength(value: unknown, max: number): boolean {
  return typeof value === 'string' && Buffer.byteLength(value, 'utf8') <= max;
}

/**
 * Limita o tamanho em bytes UTF-8, não em caracteres: acentos e emoji ocupam mais de 1 byte,
 * e limites como o do bcrypt (72 bytes) são em bytes.
 */
export function MaxByteLength(max: number, options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: MAX_BYTE_LENGTH,
      constraints: [max],
      validator: {
        validate: (value): boolean => maxByteLength(value, max),
        defaultMessage: buildMessage(
          (eachPrefix) => `${eachPrefix}$property deve ter no máximo $constraint1 bytes`,
          options,
        ),
      },
    },
    options,
  );
}
