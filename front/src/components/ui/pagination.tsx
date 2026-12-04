import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from './button';

const NUMBER_FORMAT = new Intl.NumberFormat('pt-BR');

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  // Itens mostrados nesta página (a última pode ter menos que `pageSize`).
  shown: number;
  isDisabled: boolean;
  onChange: (page: number) => void;
};

// Rodapé de lista paginada: "Mostrando 1–20 de 1.344", Anterior e Próxima.
export function Pagination({
  page,
  pageSize,
  total,
  shown,
  isDisabled,
  onChange,
}: PaginationProps): ReactElement {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = (page - 1) * pageSize + shown;
  const hasNext = page * pageSize < total;

  return (
    <nav aria-label="Paginação" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted tabular-nums" aria-live="polite">
        Mostrando {NUMBER_FORMAT.format(first)}–{NUMBER_FORMAT.format(last)} de{' '}
        {NUMBER_FORMAT.format(total)}
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          disabled={isDisabled || page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Anterior
        </Button>
        <Button
          variant="secondary"
          disabled={isDisabled || !hasNext}
          onClick={() => onChange(page + 1)}
        >
          Próxima
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  );
}
