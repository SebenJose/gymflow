import {
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';
import {
  ASSESSMENT_MAX_BODY_FAT_PERCENT,
  ASSESSMENT_MAX_WEIGHT_KG,
  ASSESSMENT_MIN_BODY_FAT_PERCENT,
  ASSESSMENT_MIN_WEIGHT_KG,
  ASSESSMENT_NOTES_MAX_LENGTH,
} from './assessment-constraints.js';

export class CreateAssessmentDto {
  @IsUUID('all', { message: 'Informe um aluno válido' })
  studentId: string;

  @Matches(ISO_DATE_PATTERN, { message: 'A data da avaliação deve estar no formato AAAA-MM-DD' })
  assessedOn: string;

  @IsNumber(
    { maxDecimalPlaces: 1 },
    { message: 'O peso deve ser um número com até 1 casa decimal' },
  )
  @Min(ASSESSMENT_MIN_WEIGHT_KG, { message: `O peso mínimo é ${ASSESSMENT_MIN_WEIGHT_KG} kg` })
  @Max(ASSESSMENT_MAX_WEIGHT_KG, { message: `O peso máximo é ${ASSESSMENT_MAX_WEIGHT_KG} kg` })
  weightKg: number;

  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 1 },
    { message: 'O percentual de gordura deve ser um número com até 1 casa decimal' },
  )
  @Min(ASSESSMENT_MIN_BODY_FAT_PERCENT, {
    message: `O percentual de gordura mínimo é ${ASSESSMENT_MIN_BODY_FAT_PERCENT}%`,
  })
  @Max(ASSESSMENT_MAX_BODY_FAT_PERCENT, {
    message: `O percentual de gordura máximo é ${ASSESSMENT_MAX_BODY_FAT_PERCENT}%`,
  })
  bodyFatPercent?: number;

  @IsOptional()
  @IsString({ message: 'As observações devem ser um texto' })
  @MaxLength(ASSESSMENT_NOTES_MAX_LENGTH, {
    message: `As observações devem ter no máximo ${ASSESSMENT_NOTES_MAX_LENGTH} caracteres`,
  })
  notes?: string;

  @IsOptional()
  @Matches(ISO_DATE_PATTERN, {
    message: 'A data da próxima reavaliação deve estar no formato AAAA-MM-DD',
  })
  nextAssessmentOn?: string;
}
