import { act, renderHook } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { useSingleFlightSubmit } from './use-single-flight-submit';

type Values = { email: string };

function setup(handler: (values: Values) => Promise<void>): () => Promise<void> {
  const { result } = renderHook(() => {
    const form = useForm<Values>({ defaultValues: { email: 'ana@gymflow.dev' } });
    return useSingleFlightSubmit(form, handler);
  });
  return (): Promise<void> => result.current();
}

describe('useSingleFlightSubmit', () => {
  it('ignora envios repetidos enquanto o primeiro não termina', async () => {
    let finish: () => void = () => undefined;
    const handler = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const submit = setup(handler);

    await act(async () => {
      const first = submit();
      void submit();
      void submit();
      // O RHF valida de forma assíncrona antes de chamar o handler.
      await vi.waitFor(() => expect(handler).toHaveBeenCalled());
      finish();
      await first;
    });

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith({ email: 'ana@gymflow.dev' }, undefined);
  });

  it('libera um novo envio depois que o anterior termina', async () => {
    const handler = vi.fn(() => Promise.resolve());
    const submit = setup(handler);

    await act(async () => {
      await submit();
      await submit();
    });

    expect(handler).toHaveBeenCalledTimes(2);
  });
});
