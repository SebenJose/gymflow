import type { ReactElement } from 'react';
import { FormProvider } from 'react-hook-form';
import type { UseWorkoutEditorResult } from '../hooks/use-workout-editor';
import { ExerciseFields } from './exercise-fields';
import { WorkoutDetailsFields } from './workout-details-fields';
import { WorkoutFormHeader } from './workout-form-header';
import { WorkoutSaveError } from './workout-save-error';

type WorkoutFormProps = {
  editor: UseWorkoutEditorResult;
  title: string;
  subtitle: string;
};

// Apresentação do formulário. Durante o envio, a fieldset desabilita os campos sem tirar o
// foco do botão de salvar (que fica fora dela).
export function WorkoutForm({ editor, title, subtitle }: WorkoutFormProps): ReactElement {
  const { form, exercises, onSubmit, isSaving, saveError, isEditing, cancelHref } = editor;

  return (
    <FormProvider {...form}>
      <form
        onSubmit={onSubmit}
        noValidate
        aria-busy={isSaving || undefined}
        className="flex flex-col gap-6"
      >
        <WorkoutFormHeader
          title={title}
          subtitle={subtitle}
          cancelHref={cancelHref}
          isSaving={isSaving}
        />
        {saveError ? <WorkoutSaveError error={saveError} /> : null}
        <fieldset disabled={isSaving} className="m-0 flex min-w-0 flex-col gap-6 border-0 p-0">
          <WorkoutDetailsFields />
          <ExerciseFields exercises={exercises} isEditing={isEditing} />
        </fieldset>
      </form>
    </FormProvider>
  );
}
