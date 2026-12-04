import type { ReactElement, ReactNode } from 'react';

export type StudentStat = {
  label: string;
  value: string;
  // Botão de edição ao lado do valor (só a meta tem).
  action?: ReactNode;
};

type StudentStatsProps = {
  stats: readonly StudentStat[];
};

// Números do cartão do aluno, separados por um traço vertical como no protótipo.
export function StudentStats({ stats }: StudentStatsProps): ReactElement {
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-3 lg:flex-nowrap">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex min-w-24 flex-col gap-1 lg:border-l lg:border-border lg:pl-6"
        >
          <dt className="text-xs text-muted">{stat.label}</dt>
          <dd className="flex items-center gap-1.5 text-lg font-semibold text-foreground tabular-nums">
            {stat.value}
            {stat.action}
          </dd>
        </div>
      ))}
    </dl>
  );
}
