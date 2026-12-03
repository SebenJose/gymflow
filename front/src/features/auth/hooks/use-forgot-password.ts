import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { forgotPasswordSchema, type ForgotPasswordInput } from '../schemas/password-reset-schema';
import {
  requestPasswordReset,
  toAuthFormError,
  type AuthFormError,
} from '../services/auth-service';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';

export type UseForgotPasswordResult = {
  form: UseFormReturn<ForgotPasswordInput>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  serverError: AuthFormError | undefined;
  isSubmitting: boolean;
  // E-mail para o qual o link foi pedido; definido depois de um envio sem erro.
  sentTo: string | undefined;
};

export function useForgotPassword(): UseForgotPasswordResult {
  const [serverError, setServerError] = useState<AuthFormError | undefined>(undefined);
  const [sentTo, setSentTo] = useState<string | undefined>(undefined);
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const submitRequest = async (values: ForgotPasswordInput): Promise<void> => {
    setServerError(undefined);
    try {
      await requestPasswordReset(values.email);
      setSentTo(values.email);
    } catch (cause: unknown) {
      setServerError(toAuthFormError(cause));
    }
  };

  const onSubmit = useSingleFlightSubmit(form, submitRequest);

  return {
    form,
    onSubmit,
    serverError,
    isSubmitting: form.formState.isSubmitting,
    sentTo,
  };
}
