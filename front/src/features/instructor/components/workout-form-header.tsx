import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { PageHeader } from '@/components/ui/page-header';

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
    <PageHeader
      title={title}
      subtitle={subtitle}
      actions={
        <>
          <LinkButton href={cancelHref} variant="ghost">
            Cancelar
          </LinkButton>
          <Button type="submit" isLoading={isSaving}>
            <Check aria-hidden="true" className="size-4" />
            Salvar ficha
          </Button>
        </>
      }
    />
  );
}
