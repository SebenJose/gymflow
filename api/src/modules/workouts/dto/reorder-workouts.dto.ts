import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';
import { WORKOUT_REORDER_MAX } from './workout-constraints.js';

/**
 * Todas as fichas do aluno, na nova ordem (a primeira vira o Treino A). O teto é bem maior que o
 * limite de criação: alunos de antes dele podem ter mais fichas e precisam conseguir reordenar.
 */
export class ReorderWorkoutsDto {
  @IsUUID('all', { message: 'Informe um aluno válido' })
  studentId: string;

  @IsArray({ message: 'A ordem deve ser uma lista de fichas' })
  @ArrayMinSize(1, { message: 'Informe a ordem das fichas' })
  @ArrayMaxSize(WORKOUT_REORDER_MAX, {
    message: `A ordem pode ter no máximo ${WORKOUT_REORDER_MAX} fichas`,
  })
  @ArrayUnique({ message: 'Uma ficha não pode aparecer duas vezes na ordem' })
  @IsUUID('all', { each: true, message: 'Identificador de ficha inválido' })
  workoutIds: string[];
}
