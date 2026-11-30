import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';

type WeekFilterProps = {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
};

export function WeekFilter({ label, onPrevious, onNext }: WeekFilterProps): ReactElement {
  return (
    <nav
      aria-label="Trocar de semana"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <Button variant="secondary" onClick={onPrevious}>
        <ChevronLeft aria-hidden="true" className="size-4" />
        Semana anterior
      </Button>
      <p className="order-first w-full text-center text-sm font-semibold text-foreground sm:order-none sm:w-auto">
        {label}
      </p>
      <Button variant="secondary" onClick={onNext}>
        Próxima semana
        <ChevronRight aria-hidden="true" className="size-4" />
      </Button>
    </nav>
  );
}
