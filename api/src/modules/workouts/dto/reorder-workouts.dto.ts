import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';
import { WORKOUT_MAX_PER_STUDENT } from './workout-constraints.js';

/** Todas as fichas do aluno, na nova ordem (a primeira vira o Treino A). */
export class ReorderWorkoutsDto {
  @IsUUID('all', { message: 'Informe um aluno válido' })
  studentId: string;

  @IsArray({ message: 'A ordem deve ser uma lista de fichas' })
  @ArrayMinSize(1, { message: 'Informe a ordem das fichas' })
  @ArrayMaxSize(WORKOUT_MAX_PER_STUDENT, {
    message: `A ordem pode ter no máximo ${WORKOUT_MAX_PER_STUDENT} fichas`,
  })
  @ArrayUnique({ message: 'Uma ficha não pode aparecer duas vezes na ordem' })
  @IsUUID('all', { each: true, message: 'Identificador de ficha inválido' })
  workoutIds: string[];
}
