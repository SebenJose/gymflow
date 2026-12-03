import { ArrowUpRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { UsePlanChangeResult } from '../hooks/use-plan-change';
import { PlanChangeSummary } from './plan-change-summary';

type ChangePlanDialogProps = {
  change: UsePlanChangeResult;
};

const FALLBACK_TITLE = 'Mudar de plano';

// "Mudar para o plano X?" com a prévia da API; só confirma com a prévia carregada.
export function ChangePlanDialog({ change }: ChangePlanDialogProps): ReactElement {
  const { plan, isSubmitting } = change;

  return (
    <Dialog
      open={change.isDialogOpen}
      onClose={change.close}
      icon={ArrowUpRight}
      title={plan ? `Mudar para o plano ${plan.name}?` : FALLBACK_TITLE}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={isSubmitting}
            onClick={change.close}
          >
            Voltar
          </Button>
          <Button
            className="flex-1"
            disabled={change.preview.status !== 'ready'}
            isLoading={isSubmitting}
            onClick={change.confirm}
          >
            Confirmar mudança
          </Button>
        </>
      }
    >
      <p>
        A diferença é cobrada proporcionalmente na próxima mensalidade. Você mantém suas fichas e
        aulas agendadas.
      </p>
      <PlanChangeSummary state={change.preview} />
    </Dialog>
  );
}
