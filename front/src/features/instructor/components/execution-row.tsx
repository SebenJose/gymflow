import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import type { RecentExecution } from '../utils/recent-executions';

type ExecutionRowProps = { execution: RecentExecution };

export function ExecutionRow({ execution }: ExecutionRowProps): ReactElement {
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-6">
      <p className="w-32 shrink-0 text-sm text-muted">{execution.when}</p>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-semibold text-foreground">{execution.title}</p>
        <p className="text-xs text-muted">{execution.detail}</p>
      </div>
      <Badge tone={execution.isFinished ? 'success' : 'primary'} dot>
        {execution.isFinished ? 'Concluído' : 'Em andamento'}
      </Badge>
    </li>
  );
}
