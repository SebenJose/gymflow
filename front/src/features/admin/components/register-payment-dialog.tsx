import { CircleAlert, Receipt } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import type { UseRegisterPaymentResult } from '../hooks/use-register-payment';
import { PendingInvoiceOptions } from './pending-invoice-options';
import { StudentPicker } from './student-picker';

type RegisterPaymentDialogProps = {
  payment: UseRegisterPaymentResult;
};

// Dois passos no mesmo diálogo: escolher o aluno e, depois, a mensalidade a marcar como paga.
export function RegisterPaymentDialog({ payment }: RegisterPaymentDialogProps): ReactElement {
  const { student, invoices, form, submission } = payment;
  const canPay = invoices.status === 'ready' && invoices.items.length > 0;

  return (
    <Dialog
      open={payment.isOpen}
      onClose={payment.close}
      icon={Receipt}
      title="Registrar pagamento"
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submission.isPending}
            onClick={payment.close}
          >
            Voltar
          </Button>
          <Button
            className="flex-1"
            disabled={!canPay}
            isLoading={submission.isPending}
            onClick={submission.submit}
          >
            Registrar pagamento
          </Button>
        </>
      }
    >
      {student === undefined ? (
        <StudentPicker search={payment.search} onChoose={payment.chooseStudent} />
      ) : (
        <form onSubmit={submission.submit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-foreground">
              Aluno: <span className="font-semibold">{student.name}</span>
            </p>
            <Button
              variant="secondary"
              disabled={submission.isPending}
              onClick={payment.changeStudent}
            >
              Trocar aluno
            </Button>
          </div>
          {invoices.status === 'loading' ? <Skeleton className="h-14 w-full" /> : null}
          {invoices.status === 'error' ? (
            <p role="alert" className="text-sm text-danger">
              Não foi possível carregar as mensalidades. Escolha o aluno de novo.
            </p>
          ) : null}
          {invoices.status === 'ready' ? (
            <PendingInvoiceOptions invoices={invoices.items} field={form.register('invoiceId')} />
          ) : null}
        </form>
      )}
      {submission.error ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {submission.error}
        </p>
      ) : null}
    </Dialog>
  );
}
