'use client';

import type { ReactElement } from 'react';
import { studentIdSchema } from '../schemas/student-schema';
import { StudentNotFound } from './student-not-found';
import { StudentWorkoutsContent } from './student-workouts-content';

type StudentWorkoutsViewProps = {
  studentId: string;
};

// Id mal formado nem chega à API: a tela trata como aluno não encontrado.
export function StudentWorkoutsView({ studentId }: StudentWorkoutsViewProps): ReactElement {
  if (!studentIdSchema.safeParse(studentId).success) return <StudentNotFound />;
  return <StudentWorkoutsContent key={studentId} studentId={studentId} />;
}
