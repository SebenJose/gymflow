import { Ban } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { formatDate } from '@/lib/format';
import type { UsePlanCancellationResult } from '../hooks/use-plan-cancellation';

type CancelPlanDialogProps = {
  cancellation: UsePlanCancellationResult;
  planName: string;
  // Último dia de acesso se cancelar hoje (a véspera do próximo vencimento).
  accessUntil: string;
};

export function CancelPlanDialog({
  cancellation,
  planName,
  accessUntil,
}: CancelPlanDialogProps): ReactElement {
  return (
    <Dialog
      open={cancellation.isDialogOpen}
      onClose={cancellation.close}
      icon={Ban}
      title="Cancelar plano?"
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={cancellation.isSubmitting}
            onClick={cancellation.close}
          >
            Voltar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            isLoading={cancellation.isSubmitting}
            onClick={cancellation.confirm}
          >
            Cancelar plano
          </Button>
        </>
      }
    >
      <p>
        {`Você continua com o plano ${planName} até ${formatDate(accessUntil)}, véspera do próximo vencimento. As mensalidades seguintes não serão cobradas; as já vencidas continuam em aberto. Depois de cancelado, só é possível contratar um plano novo.`}
      </p>
    </Dialog>
  );
}
