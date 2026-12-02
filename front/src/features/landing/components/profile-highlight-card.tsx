import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import type { ProfileHighlight } from '../constants/landing-content';

type ProfileHighlightCardProps = {
  highlight: ProfileHighlight;
};

export function ProfileHighlightCard({ highlight }: ProfileHighlightCardProps): ReactElement {
  const Icon = highlight.icon;

  return (
    <article className="flex h-full flex-col gap-5 rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon aria-hidden className="size-5" />
        </span>
        <p className="text-sm text-muted">{highlight.role}</p>
      </div>
      <h3 className="text-xl font-semibold text-foreground">{highlight.title}</h3>
      <ul className="flex flex-col gap-3 text-sm text-muted">
        {highlight.items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}
