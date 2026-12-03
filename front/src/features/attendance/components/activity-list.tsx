import { CalendarDays, Dumbbell, History, type LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { EmptyState } from '@/components/ui/empty-state';
import type { ActivityItem, ActivityKind } from '../utils/recent-activity';

type ActivityListProps = {
  items: ActivityItem[];
};

const KIND_ICON: Record<ActivityKind, LucideIcon> = {
  workout: Dumbbell,
  class: CalendarDays,
};

export function ActivityList({ items }: ActivityListProps): ReactElement {
  return (
    <section
      aria-labelledby="recent-activity-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6"
    >
      <h2 id="recent-activity-title" className="text-lg font-semibold text-foreground">
        Atividades recentes
      </h2>
      {items.length === 0 ? (
        <EmptyState
          icon={History}
          title="Nenhuma atividade no período"
          description="Treinos concluídos e aulas assistidas aparecem aqui."
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {items.map((item) => {
            const Icon = KIND_ICON[item.kind];
            return (
              <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-2"
                >
                  <Icon className="size-4 text-primary" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-foreground">{item.title}</p>
                  <p className="truncate text-[13px] text-muted">{item.subtitle}</p>
                </div>
                <span className="shrink-0 text-[13px] text-muted">{item.when}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
