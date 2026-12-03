import { ArrayMinSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';

/**
 * Todas as fichas do aluno, na nova ordem (a primeira vira o Treino A). Sem teto de tamanho: o
 * service exige exatamente as fichas atuais, e alunos de antes do limite podem ter mais que ele.
 */
export class ReorderWorkoutsDto {
  @IsUUID('all', { message: 'Informe um aluno válido' })
  studentId: string;

  @IsArray({ message: 'A ordem deve ser uma lista de fichas' })
  @ArrayMinSize(1, { message: 'Informe a ordem das fichas' })
  @ArrayUnique({ message: 'Uma ficha não pode aparecer duas vezes na ordem' })
  @IsUUID('all', { each: true, message: 'Identificador de ficha inválido' })
  workoutIds: string[];
}
