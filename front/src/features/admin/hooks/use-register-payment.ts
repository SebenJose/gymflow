'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { getAcademyToday } from '@/lib/academy-time';
import { toErrorMessage } from '@/lib/error-message';
import type { Submission } from '@/lib/submission';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';
import { toast } from '@/stores/toast-store';
import { paymentSchema, type PaymentInput } from '../schemas/payment-schema';
import { listSubscriptions, payInvoice } from '../services/subscriptions-admin-service';
import {
  pendingInvoicesOf,
  type PendingInvoice,
  type StudentChoice,
} from '../utils/pending-invoices';
import { useStudentSearch, type UseStudentSearchResult } from './use-student-search';

const PAY_FALLBACK_MESSAGE = 'Não foi possível registrar o pagamento. Tente novamente.';
const PAID_TITLE = 'Mensalidade marcada como paga';
const EMPTY_VALUES: PaymentInput = { invoiceId: '' };

type InvoicesState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; items: PendingInvoice[] };

export type UseRegisterPaymentResult = {
  isOpen: boolean;
  search: UseStudentSearchResult;
  student: StudentChoice | undefined;
  invoices: InvoicesState;
  form: UseFormReturn<PaymentInput>;
  submission: Submission;
  open: () => void;
  close: () => void;
  chooseStudent: (student: StudentChoice) => void;
  changeStudent: () => void;
  // Pela linha da tabela: aluno e mensalidade já escolhidos, só falta conferir e confirmar.
  openFor: (student: StudentChoice, invoiceId: string) => void;
};

// "Registrar pagamento" do cabeçalho: escolhe o aluno e depois a mensalidade (a mais antiga já marcada).
export function useRegisterPayment(onPaid: () => void): UseRegisterPaymentResult {
  const form = useForm<PaymentInput>({
    resolver: zodResolver(paymentSchema),
    defaultValues: EMPTY_VALUES,
  });
  const search = useStudentSearch();
  const [isOpen, setIsOpen] = useState(false);
  const [student, setStudent] = useState<StudentChoice | undefined>(undefined);
  const [invoices, setInvoices] = useState<InvoicesState>({ status: 'loading' });
  const [error, setError] = useState<string | undefined>(undefined);
  // Troca rápida de aluno: só as mensalidades do último escolhido entram na tela.
  const chosenId = useRef<string | undefined>(undefined);
  const isPending = form.formState.isSubmitting;

  const loadInvoices = async (
    studentId: string,
    preferredId: string | undefined,
  ): Promise<void> => {
    try {
      const items = pendingInvoicesOf(await listSubscriptions({ studentId }), getAcademyToday());
      if (chosenId.current !== studentId) return;
      setInvoices({ status: 'ready', items });
      const preferred = items.find((item) => item.id === preferredId);
      form.reset({ invoiceId: preferred?.id ?? items[0]?.id ?? '' });
    } catch {
      if (chosenId.current === studentId) setInvoices({ status: 'error' });
    }
  };

  const chooseStudent = (next: StudentChoice, preferredId?: string): void => {
    chosenId.current = next.id;
    setStudent(next);
    setError(undefined);
    setInvoices({ status: 'loading' });
    void loadInvoices(next.id, preferredId);
  };

  const changeStudent = (): void => {
    chosenId.current = undefined;
    setStudent(undefined);
    form.reset(EMPTY_VALUES);
  };

  const save = async ({ invoiceId }: PaymentInput): Promise<void> => {
    setError(undefined);
    try {
      await payInvoice(invoiceId);
      toast.success(
        PAID_TITLE,
        student === undefined ? undefined : `Pagamento de ${student.name}.`,
      );
      setIsOpen(false);
      onPaid();
    } catch (cause: unknown) {
      setError(toErrorMessage(cause, PAY_FALLBACK_MESSAGE));
    }
  };

  return {
    isOpen,
    search,
    student,
    invoices,
    form,
    submission: { isPending, error, submit: useSingleFlightSubmit(form, save) },
    open: () => {
      search.reset();
      changeStudent();
      setError(undefined);
      setIsOpen(true);
    },
    close: () => {
      if (!isPending) setIsOpen(false);
    },
    chooseStudent: (next) => chooseStudent(next),
    changeStudent,
    openFor: (next, invoiceId) => {
      search.reset();
      setIsOpen(true);
      chooseStudent(next, invoiceId);
    },
  };
}
