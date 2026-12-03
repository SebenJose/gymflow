import { MessageSquarePlus } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import type { CompleteExerciseFormValues } from '../schemas/complete-exercise-form-schema';

// O comentário é opcional e não está no protótipo: fica recolhido atrás de um link até ser usado.
export function CompletionNotesField(): ReactElement {
  const {
    register,
    formState: { errors },
  } = useFormContext<CompleteExerciseFormValues>();
  const error = errors.notes?.message;
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen && error === undefined) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex w-fit cursor-pointer items-center gap-2 rounded-lg text-sm font-medium text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
      >
        <MessageSquarePlus aria-hidden="true" className="size-4" />
        Comentário para o instrutor
      </button>
    );
  }

  return (
    <Field label="Comentário para o instrutor (opcional)" error={error}>
      {(controlProps) => (
        <Textarea
          {...controlProps}
          {...register('notes')}
          rows={2}
          autoFocus
          placeholder="Ex.: carga leve, dá para subir"
        />
      )}
    </Field>
  );
}
