import { ArrayMaxSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';
import { INSTRUCTOR_MAX_UNITS } from './unit-constraints.js';

/** Lista completa das unidades do instrutor; substitui a atual (vazia remove todas). */
export class SetInstructorUnitsDto {
  @IsArray({ message: 'unitIds deve ser uma lista' })
  @ArrayMaxSize(INSTRUCTOR_MAX_UNITS, {
    message: `Informe no máximo ${INSTRUCTOR_MAX_UNITS} unidades`,
  })
  @ArrayUnique({ message: 'unitIds não pode ter unidades repetidas' })
  @IsUUID('all', { each: true, message: 'Cada unidade deve ser um identificador válido' })
  unitIds: string[];
}
