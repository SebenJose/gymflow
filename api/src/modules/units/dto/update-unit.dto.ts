import { Equals, IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { UNIT_ADDRESS_MAX_LENGTH, UNIT_NAME_MAX_LENGTH } from './unit-constraints.js';

/** Mesmas regras do cadastro, com todos os campos opcionais. */
export class UpdateUnitDto {
  @IsOptional()
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'O nome não pode ficar vazio' })
  @MaxLength(UNIT_NAME_MAX_LENGTH, {
    message: `O nome deve ter no máximo ${UNIT_NAME_MAX_LENGTH} caracteres`,
  })
  name?: string;

  /** `null` remove o endereço. */
  @IsOptional()
  @IsString({ message: 'O endereço deve ser um texto' })
  @IsNotEmpty({ message: 'O endereço não pode ficar vazio' })
  @MaxLength(UNIT_ADDRESS_MAX_LENGTH, {
    message: `O endereço deve ter no máximo ${UNIT_ADDRESS_MAX_LENGTH} caracteres`,
  })
  address?: string | null;

  @IsOptional()
  @IsBoolean({ message: 'isActive deve ser verdadeiro ou falso' })
  isActive?: boolean;

  /** Só aceita `true`: a padrão deixa de ser padrão quando outra unidade é marcada. */
  @IsOptional()
  @Equals(true, { message: 'isDefault só aceita true; para trocar a padrão, marque outra unidade' })
  isDefault?: true;
}
