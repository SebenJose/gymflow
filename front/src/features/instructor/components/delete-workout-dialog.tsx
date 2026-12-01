'use client';

import { Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

type DeleteWorkoutDialogProps = {
  isOpen: boolean;
  workoutName: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

export function DeleteWorkoutDialog({
  isOpen,
  workoutName,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteWorkoutDialogProps): ReactElement {
  return (
    <Dialog
      open={isOpen}
      onClose={onCancel}
      title="Excluir ficha?"
      icon={Trash2}
      footer={
        <>
          <Button variant="secondary" className="flex-1" disabled={isDeleting} onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="danger" className="flex-1" isLoading={isDeleting} onClick={onConfirm}>
            Excluir ficha
          </Button>
        </>
      }
    >
      <p>
        A ficha <span className="font-semibold text-foreground">{workoutName}</span> será removida
        do aluno. Esta ação não pode ser desfeita.
      </p>
    </Dialog>
  );
}
