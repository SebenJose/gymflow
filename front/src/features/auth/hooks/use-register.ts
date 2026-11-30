import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState, type BaseSyntheticEvent } from 'react';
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

  return {
    form,
    onSubmit: form.handleSubmit(submitRegister),
    serverError,
    isSubmitting: form.formState.isSubmitting,
  };
}
