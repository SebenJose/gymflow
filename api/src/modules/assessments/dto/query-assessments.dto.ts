import { IsUUID } from 'class-validator';

/** Filtro da equipe; o aluno usa `GET /assessments/me`. */
export class QueryAssessmentsDto {
  @IsUUID('all', { message: 'Informe um aluno válido em studentId' })
  studentId: string;
}
