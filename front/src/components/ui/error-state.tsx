import { RefreshCw, WifiOff } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';

const DEFAULT_ERROR_MESSAGE = 'Não foi possível carregar';
const ERROR_HINT = 'Verifique sua conexão e tente novamente.';

type ErrorStateProps = {
  message?: string | undefined;
  onRetry: () => void;
};

// Conteúdo apenas, como EmptyState: a superfície fica com quem usa.
export function ErrorState({
  message = DEFAULT_ERROR_MESSAGE,
  onRetry,
}: ErrorStateProps): ReactElement {
  return (
    <div
      role="alert"
      className="flex w-full flex-1 flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-danger/10">
        <WifiOff aria-hidden="true" className="size-[26px] text-danger" />
      </div>
      <div className="flex w-[260px] max-w-full flex-col gap-1.5">
        <p className="text-[17px] font-semibold text-foreground">{message}</p>
        <p className="text-sm/[21px] text-muted">{ERROR_HINT}</p>
      </div>
      <Button type="button" onClick={onRetry}>
        <RefreshCw aria-hidden="true" className="size-4" />
        Tentar de novo
      </Button>
    </div>
  );
}
