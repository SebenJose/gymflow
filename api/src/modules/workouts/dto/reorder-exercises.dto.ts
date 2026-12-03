import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';
import { WORKOUT_MAX_EXERCISES } from './workout-constraints.js';

/** Todos os exercícios da ficha, na nova ordem. */
export class ReorderExercisesDto {
  @IsArray({ message: 'A ordem deve ser uma lista de exercícios' })
  @ArrayMinSize(1, { message: 'Informe a ordem dos exercícios' })
  @ArrayMaxSize(WORKOUT_MAX_EXERCISES, {
    message: `A ficha pode ter no máximo ${WORKOUT_MAX_EXERCISES} exercícios`,
  })
  @ArrayUnique({ message: 'Um exercício não pode aparecer duas vezes na ordem' })
  @IsUUID('all', { each: true, message: 'Identificador de exercício inválido' })
  exerciseIds: string[];
}
