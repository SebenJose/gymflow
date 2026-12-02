'use client';

import type { ReactElement } from 'react';
import { useWorkoutEditor, type WorkoutEditorMode } from '../hooks/use-workout-editor';
import { WorkoutForm } from './workout-form';

type WorkoutEditorFormProps = {
  mode: WorkoutEditorMode;
  studentName: string;
};

// Container: liga o hook de edição ao formulário e escolhe os textos de cada modo.
export function WorkoutEditorForm({ mode, studentName }: WorkoutEditorFormProps): ReactElement {
  const editor = useWorkoutEditor(mode);
  const title = mode.kind === 'create' ? 'Nova ficha de treino' : `Editar ${mode.workout.name}`;
  const isCreating = mode.kind === 'create';
  const subtitle = isCreating
    ? `Para ${studentName} · a ficha fica visível para o aluno assim que você salvar`
    : `${studentName} · alterações ficam visíveis para o aluno assim que você salvar`;

  return <WorkoutForm editor={editor} title={title} subtitle={subtitle} />;
}
