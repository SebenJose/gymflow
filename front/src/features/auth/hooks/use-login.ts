import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { ROLE_HOME } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';
import { loginSchema, type LoginInput } from '../schemas/login-schema';
import { login, toAuthFormError, type AuthFormError } from '../services/auth-service';

export type UseLoginResult = {
  form: UseFormReturn<LoginInput>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  serverError: AuthFormError | undefined;
  isSubmitting: boolean;
};

export function useLogin(): UseLoginResult {
  const router = useRouter();
  const setSession = useSessionStore((state) => state.setSession);
  const [serverError, setServerError] = useState<AuthFormError | undefined>(undefined);
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  // Trava síncrona: handleSubmit aceita chamadas repetidas (duplo clique, Enter) antes do
  // isSubmitting do RHF atualizar no render.
  const isInFlight = useRef(false);

  const submitLogin = async (values: LoginInput): Promise<void> => {
    setServerError(undefined);
    try {
      const session = await login(values);
      setSession(session.accessToken, session.user);
      router.replace(ROLE_HOME[session.user.role]);
    } catch (cause: unknown) {
      setServerError(toAuthFormError(cause));
    }
  };

  const onSubmit = (event?: BaseSyntheticEvent): Promise<void> => {
    event?.preventDefault();
    if (isInFlight.current) return Promise.resolve();
    isInFlight.current = true;
    return form
      .handleSubmit(submitLogin)()
      .finally(() => {
        isInFlight.current = false;
      });
  };

  return {
    form,
    onSubmit,
    serverError,
    isSubmitting: form.formState.isSubmitting,
  };
}
