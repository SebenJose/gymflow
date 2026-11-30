import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { ROLE_HOME } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';
import { registerSchema, type RegisterInput } from '../schemas/register-schema';
import { register, toAuthFormError, type AuthFormError } from '../services/auth-service';

export type UseRegisterResult = {
  form: UseFormReturn<RegisterInput>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  serverError: AuthFormError | undefined;
  isSubmitting: boolean;
};

export function useRegister(): UseRegisterResult {
  const router = useRouter();
  const setSession = useSessionStore((state) => state.setSession);
  const [serverError, setServerError] = useState<AuthFormError | undefined>(undefined);
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  // Trava síncrona: handleSubmit aceita chamadas repetidas (duplo clique, Enter) antes do
  // isSubmitting do RHF atualizar no render.
  const isInFlight = useRef(false);

  const submitRegister = async (values: RegisterInput): Promise<void> => {
    setServerError(undefined);
    try {
      const session = await register(values);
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
      .handleSubmit(submitRegister)()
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
