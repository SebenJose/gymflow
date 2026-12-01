'use client';

import type { ReactElement } from 'react';
import { studentIdSchema } from '../schemas/student-schema';
import { StudentNotFound } from './student-not-found';
import { WorkoutCreateContent } from './workout-create-content';

type WorkoutCreateViewProps = {
  studentId: string | undefined;
};

// alunoId ausente ou mal formado nem chega à API: a tela trata como aluno não encontrado.
export function WorkoutCreateView({ studentId }: WorkoutCreateViewProps): ReactElement {
  if (studentId === undefined || !studentIdSchema.safeParse(studentId).success) {
    return <StudentNotFound />;
  }
  return <WorkoutCreateContent studentId={studentId} />;
}
