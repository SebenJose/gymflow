import { CalendarDays, ChartColumn, Dumbbell, type LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';

type PreviewItem = {
  title: string;
  description: string;
  icon: LucideIcon;
};

// Ilustração sem dados de demonstração: descreve o que o app faz, não valores de uma academia.
const PREVIEW_ITEMS: readonly PreviewItem[] = [
  {
    title: 'Ficha montada pelo instrutor',
    description: 'Séries, carga e descanso de cada exercício.',
    icon: Dumbbell,
  },
  {
    title: 'Aulas com vagas em tempo real',
    description: 'Reserve pelo celular e veja a lotação na hora.',
    icon: CalendarDays,
  },
  {
    title: 'Frequência registrada',
    description: 'Presença nas aulas e treinos concluídos no histórico.',
    icon: ChartColumn,
  },
];

export function HeroPreview(): ReactElement {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 md:p-6">
      {PREVIEW_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.title}
            className="flex items-start gap-4 rounded-xl border border-border bg-surface-2 p-4"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="font-medium text-foreground">{item.title}</span>
              <span className="text-sm text-muted">{item.description}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
