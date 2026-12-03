import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { resetPasswordSchema, type ResetPasswordInput } from '../schemas/password-reset-schema';
import {
  resetPassword,
  toResetPasswordFormError,
  type AuthFormError,
} from '../services/auth-service';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';

export type UseResetPasswordResult = {
  form: UseFormReturn<ResetPasswordInput>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  serverError: AuthFormError | undefined;
  isSubmitting: boolean;
  isDone: boolean;
};

export function useResetPassword(token: string): UseResetPasswordResult {
  const [serverError, setServerError] = useState<AuthFormError | undefined>(undefined);
  const [isDone, setIsDone] = useState(false);
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const submitReset = async (values: ResetPasswordInput): Promise<void> => {
    setServerError(undefined);
    try {
      await resetPassword(token, values.password);
      setIsDone(true);
    } catch (cause: unknown) {
      setServerError(toResetPasswordFormError(cause));
    }
  };

  const onSubmit = useSingleFlightSubmit(form, submitReset);

  return {
    form,
    onSubmit,
    serverError,
    isSubmitting: form.formState.isSubmitting,
    isDone,
  };
}
