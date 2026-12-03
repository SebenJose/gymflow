import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { toBoolean } from '../../../common/transformers/to-boolean.transformer.js';

export class QueryPlansDto {
  /** Incluir os planos fora de contratação, em rascunho ou inativos (só administradores). */
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'includeUnavailable deve ser true ou false' })
  includeUnavailable?: boolean;
}
