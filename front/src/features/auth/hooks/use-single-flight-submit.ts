import { useRef, type BaseSyntheticEvent } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';

/**
 * Envio do formulário com trava síncrona: o handleSubmit do RHF aceita chamadas repetidas
 * (duplo clique, Enter) antes de o isSubmitting atualizar no render.
 */
export function useSingleFlightSubmit<TValues extends FieldValues>(
  form: UseFormReturn<TValues>,
  handler: (values: TValues) => Promise<void>,
): (event?: BaseSyntheticEvent) => Promise<void> {
  const isInFlight = useRef(false);

  return (event?: BaseSyntheticEvent): Promise<void> => {
    event?.preventDefault();
    if (isInFlight.current) return Promise.resolve();
    isInFlight.current = true;
    return form
      .handleSubmit(handler)()
      .finally(() => {
        isInFlight.current = false;
      });
  };
}
