'use client';

import { useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';
import type { Workout } from '@/features/workouts';
import { toast } from '@/stores/toast-store';
import { deleteWorkout } from '../services/instructor-service';

const UNEXPECTED_ERROR_MESSAGE = 'Não foi possível concluir. Tente novamente.';
const SUCCESS_TITLE = 'Ficha excluída';
const ERROR_TITLE = 'Não foi possível excluir a ficha';

export type UseWorkoutDeletionResult = {
  // Mantido após fechar, para o nome não sumir do diálogo durante a animação de saída.
  target: Workout | undefined;
  isDialogOpen: boolean;
  isDeleting: boolean;
  request: (workout: Workout) => void;
  cancel: () => void;
  confirm: () => Promise<void>;
};

function toErrorMessage(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : UNEXPECTED_ERROR_MESSAGE;
}

// `onDeleted` recebe o id da ficha excluída e recarrega a lista.
export function useWorkoutDeletion(
  onDeleted: (workoutId: string) => void,
): UseWorkoutDeletionResult {
  const [target, setTarget] = useState<Workout | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // Trava síncrona: um segundo clique antes do render não pode disparar outro DELETE.
  const isInFlight = useRef(false);

  const request = (workout: Workout): void => {
    setTarget(workout);
    setIsDialogOpen(true);
  };

  // Durante um DELETE o diálogo não fecha: senão a resposta de outra ficha fecharia o diálogo errado.
  const cancel = (): void => {
    if (isInFlight.current) return;
    setIsDialogOpen(false);
  };

  const confirm = async (): Promise<void> => {
    if (target === undefined || isInFlight.current) return;
    const workoutId = target.id;
    isInFlight.current = true;
    setIsDeleting(true);
    try {
      await deleteWorkout(workoutId);
      toast.success(SUCCESS_TITLE, `Ficha ${target.name} removida.`);
      setIsDialogOpen(false);
      onDeleted(workoutId);
    } catch (cause: unknown) {
      toast.error(ERROR_TITLE, toErrorMessage(cause));
    } finally {
      isInFlight.current = false;
      setIsDeleting(false);
    }
  };

  return { target, isDialogOpen, isDeleting, request, cancel, confirm };
}
