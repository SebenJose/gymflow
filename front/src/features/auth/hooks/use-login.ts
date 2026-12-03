import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { ROLE_HOME } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';
import { loginSchema, type LoginInput } from '../schemas/login-schema';
import { login, toAuthFormError, type AuthFormError } from '../services/auth-service';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';

export type UseLoginResult = {
  form: UseFormReturn<LoginInput>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  serverError: AuthFormError | undefined;
  isSubmitting: boolean;
};

export function useLogin(): UseLoginResult {
  const router = useRouter();
  const signIn = useSessionStore((state) => state.signIn);
  const [serverError, setServerError] = useState<AuthFormError | undefined>(undefined);
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submitLogin = async (values: LoginInput): Promise<void> => {
    setServerError(undefined);
    try {
      const session = await login(values);
      signIn(session.user);
      router.replace(ROLE_HOME[session.user.role]);
    } catch (cause: unknown) {
      setServerError(toAuthFormError(cause));
    }
  };

  const onSubmit = useSingleFlightSubmit(form, submitLogin);

  return {
    form,
    onSubmit,
    serverError,
    isSubmitting: form.formState.isSubmitting,
  };
}
