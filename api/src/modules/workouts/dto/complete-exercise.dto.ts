import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  COMPLETION_NOTES_MAX_LENGTH,
  EXERCISE_MAX_LOAD_KG,
  EXERCISE_MAX_REPS,
  EXERCISE_MAX_SETS,
} from './workout-constraints.js';

export class CompletedSetDto {
  @IsInt({ message: 'As repetições da série devem ser um número inteiro' })
  @Min(1, { message: 'Cada série deve ter pelo menos 1 repetição' })
  @Max(EXERCISE_MAX_REPS, { message: `O máximo é de ${EXERCISE_MAX_REPS} repetições por série` })
  reps: number;

  /** Ausente ou `null` para exercício sem carga (peso corporal). */
  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 1 },
    { message: 'A carga da série deve ser um número com até 1 casa decimal' },
  )
  @Min(0, { message: 'A carga não pode ser negativa' })
  @Max(EXERCISE_MAX_LOAD_KG, { message: `A carga máxima é de ${EXERCISE_MAX_LOAD_KG} kg` })
  loadKg?: number | null;
}

/** Corpo opcional: sem `completedSets`, vale o que a ficha prescreve. */
export class CompleteExerciseDto {
  @IsOptional()
  @IsArray({ message: 'As séries devem ser uma lista' })
  @ArrayMinSize(1, { message: 'Informe pelo menos 1 série' })
  @ArrayMaxSize(EXERCISE_MAX_SETS, { message: `O máximo é de ${EXERCISE_MAX_SETS} séries` })
  @ValidateNested({ each: true })
  @Type(() => CompletedSetDto)
  completedSets?: CompletedSetDto[];

  @IsOptional()
  @IsString({ message: 'O comentário deve ser um texto' })
  @MaxLength(COMPLETION_NOTES_MAX_LENGTH, {
    message: `O comentário deve ter no máximo ${COMPLETION_NOTES_MAX_LENGTH} caracteres`,
  })
  notes?: string;
}
