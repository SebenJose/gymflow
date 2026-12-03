import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { UNIT_ADDRESS_MAX_LENGTH, UNIT_NAME_MAX_LENGTH } from './unit-constraints.js';

export class CreateUnitDto {
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @MaxLength(UNIT_NAME_MAX_LENGTH, {
    message: `O nome deve ter no máximo ${UNIT_NAME_MAX_LENGTH} caracteres`,
  })
  name: string;

  @IsOptional()
  @IsString({ message: 'O endereço deve ser um texto' })
  @IsNotEmpty({ message: 'O endereço não pode ficar vazio' })
  @MaxLength(UNIT_ADDRESS_MAX_LENGTH, {
    message: `O endereço deve ter no máximo ${UNIT_ADDRESS_MAX_LENGTH} caracteres`,
  })
  address?: string;
}
