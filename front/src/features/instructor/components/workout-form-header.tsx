import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';

type WorkoutFormHeaderProps = {
  title: string;
  subtitle: string;
  cancelHref: string;
  isSaving: boolean;
};

export function WorkoutFormHeader({
  title,
  subtitle,
  cancelHref,
  isSaving,
}: WorkoutFormHeaderProps): ReactElement {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-2xl font-semibold break-words text-foreground md:text-[32px]">
          {title}
        </h1>
        <p className="text-sm break-words text-muted">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <LinkButton href={cancelHref} variant="secondary">
          Cancelar
        </LinkButton>
        <Button type="submit" isLoading={isSaving}>
          <Check aria-hidden="true" className="size-4" />
          Salvar ficha
        </Button>
      </div>
    </header>
  );
}
