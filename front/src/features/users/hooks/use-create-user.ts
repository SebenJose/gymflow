'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import { createUserSchema, type CreateUserInput } from '../schemas/create-user-schema';
import { createUser } from '../services/users-admin-service';

const CREATE_FALLBACK_MESSAGE = 'Não foi possível criar o usuário. Tente novamente.';
const CREATED_TITLE = 'Usuário criado';
const DEFAULT_ROLE: CreateUserInput['role'] = 'instructor';

const CREATE_USER_DEFAULT_VALUES: CreateUserInput = {
  name: '',
  email: '',
  password: '',
  role: DEFAULT_ROLE,
};

export type UseCreateUserResult = {
  form: UseFormReturn<CreateUserInput>;
  isOpen: boolean;
  isSubmitting: boolean;
  submitError: string | undefined;
  openCreate: () => void;
  close: () => void;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
};

// `onCreated` avisa a tela para recarregar a lista depois de criar. Com `openWithRole`, a tela já
// abre com o diálogo aberto nesse papel (o "Novo aluno" da Visão geral).
export function useCreateUser(
  onCreated: () => void,
  openWithRole?: CreateUserInput['role'],
): UseCreateUserResult {
  const form = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { ...CREATE_USER_DEFAULT_VALUES, role: openWithRole ?? DEFAULT_ROLE },
  });
  const [isOpen, setIsOpen] = useState(openWithRole !== undefined);
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo envio antes do render não cria o usuário duas vezes.
  const isInFlight = useRef(false);

  const openCreate = (): void => {
    form.reset(CREATE_USER_DEFAULT_VALUES);
    setSubmitError(undefined);
    setIsOpen(true);
  };

  // Durante o envio o diálogo não fecha: a resposta chegaria em um formulário já descartado.
  const close = (): void => {
    if (isInFlight.current) return;
    setIsOpen(false);
  };

  const save = async (values: CreateUserInput): Promise<void> => {
    setSubmitError(undefined);
    try {
      const created = await createUser(values);
      toast.success(CREATED_TITLE, `${created.name} foi cadastrado.`);
      setIsOpen(false);
      onCreated();
    } catch (cause: unknown) {
      // Erro fica no alerta do diálogo (sem toast), que continua aberto com os dados digitados.
      setSubmitError(toErrorMessage(cause, CREATE_FALLBACK_MESSAGE));
    }
  };

  const submit = (event?: BaseSyntheticEvent): Promise<void> => {
    event?.preventDefault();
    if (isInFlight.current) return Promise.resolve();
    isInFlight.current = true;
    return form
      .handleSubmit(save)()
      .finally(() => {
        isInFlight.current = false;
      });
  };

  return {
    form,
    isOpen,
    isSubmitting: form.formState.isSubmitting,
    submitError,
    openCreate,
    close,
    submit,
  };
}
