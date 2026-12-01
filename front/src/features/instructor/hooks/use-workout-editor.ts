'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type BaseSyntheticEvent } from 'react';
import {
  useFieldArray,
  useForm,
  type UseFieldArrayReturn,
  type UseFormReturn,
} from 'react-hook-form';
import type { Workout } from '@/features/workouts';
import type { ApiError } from '@/lib/api-error';
import { toast } from '@/stores/toast-store';
import { workoutFormSchema, type WorkoutFormValues } from '../schemas/workout-form-schema';
import { createWorkout } from '../services/workout-editor-service';
import { createBaseline, type WorkoutBaseline } from '../utils/workout-changes';
import { syncWorkoutChanges } from '../utils/sync-workout-changes';
import { toSaveError } from '../utils/workout-save-error';
import { toDefaultValues, toExercisePayload, toWorkoutPayload } from '../utils/workout-payload';

export type WorkoutEditorMode =
  { kind: 'create'; studentId: string } | { kind: 'edit'; workout: Workout };

export type ExerciseFieldArray = UseFieldArrayReturn<WorkoutFormValues, 'exercises', 'id'>;

export type UseWorkoutEditorResult = {
  form: UseFormReturn<WorkoutFormValues>;
  exercises: ExerciseFieldArray;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  isSaving: boolean;
  saveError: ApiError | undefined;
  isEditing: boolean;
  cancelHref: string;
};

const EDIT_SUCCESS_TITLE = 'Ficha salva';
const EDIT_SUCCESS_MESSAGE = 'As alterações já estão visíveis para o aluno.';

function studentPagePath(studentId: string): string {
  return `/instrutor/alunos/${studentId}`;
}

export function useWorkoutEditor(mode: WorkoutEditorMode): UseWorkoutEditorResult {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<ApiError | undefined>(undefined);
  // Trava síncrona: um segundo envio antes do render não pode disparar outra gravação.
  const isInFlight = useRef(false);
  // Depois de desmontar, a criação ainda pode terminar, mas não navega a partir da tela antiga.
  const isMounted = useRef(false);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);
  // Estado no servidor, lido uma vez; atualizado a cada operação que termina com sucesso.
  const [baseline] = useState<WorkoutBaseline>(() =>
    createBaseline(mode.kind === 'edit' ? mode.workout : undefined),
  );
  const form = useForm<WorkoutFormValues>({
    resolver: zodResolver(workoutFormSchema),
    defaultValues: toDefaultValues(mode.kind === 'edit' ? mode.workout : undefined),
  });
  const exercises = useFieldArray({ control: form.control, name: 'exercises' });

  const saveNewWorkout = async (studentId: string, values: WorkoutFormValues): Promise<void> => {
    await createWorkout({
      studentId,
      ...toWorkoutPayload(values),
      exercises: values.exercises.map(toExercisePayload),
    });
    toast.success('Ficha criada', `${values.name} foi cadastrada.`);
    if (isMounted.current) router.push(studentPagePath(studentId));
  };

  const saveChanges = async (workoutId: string, values: WorkoutFormValues): Promise<void> => {
    await syncWorkoutChanges({
      workoutId,
      baseline,
      values,
      onExerciseIdChange: (index, exerciseId) => {
        form.setValue(`exercises.${index}.exerciseId`, exerciseId);
      },
    });
    toast.success(EDIT_SUCCESS_TITLE, EDIT_SUCCESS_MESSAGE);
  };

  const submit = async (values: WorkoutFormValues): Promise<void> => {
    setSaveError(undefined);
    setIsSaving(true);
    try {
      if (mode.kind === 'create') {
        await saveNewWorkout(mode.studentId, values);
        // Sucesso na criação mantém a trava e o estado de envio até a tela sair.
        return;
      }
      await saveChanges(mode.workout.id, values);
    } catch (cause: unknown) {
      setSaveError(toSaveError(cause, mode.kind === 'create'));
    }
    setIsSaving(false);
    isInFlight.current = false;
  };

  const onSubmit = (event?: BaseSyntheticEvent): Promise<void> => {
    event?.preventDefault();
    if (isInFlight.current) return Promise.resolve();
    isInFlight.current = true;
    // Formulário inválido não envia: a trava é solta aqui.
    return form.handleSubmit(submit, () => {
      isInFlight.current = false;
    })();
  };

  return {
    form,
    exercises,
    onSubmit,
    isSaving,
    saveError,
    isEditing: mode.kind === 'edit',
    cancelHref: studentPagePath(mode.kind === 'create' ? mode.studentId : mode.workout.student.id),
  };
}
