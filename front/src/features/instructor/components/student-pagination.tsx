import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { Student } from '../schemas/student-schema';
import type { Page } from '../utils/pagination';

type StudentPaginationProps = {
  page: Page<Student>;
  onChange: (page: number) => void;
};

const PAGE_BUTTON =
  'flex size-8 cursor-pointer items-center justify-center rounded-lg border text-[13px] font-semibold tabular-nums focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40';
const IDLE = 'border-border text-foreground enabled:hover:bg-surface-2';

export function StudentPagination({ page, onChange }: StudentPaginationProps): ReactElement {
  const pages = Array.from({ length: page.pageCount }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Páginas de alunos"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-3 sm:px-6"
    >
      <p className="text-[13px] text-muted tabular-nums">
        Mostrando {page.from}–{page.to} de {page.total}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Página anterior"
          disabled={page.page === 1}
          onClick={() => onChange(page.page - 1)}
          className={cn(PAGE_BUTTON, IDLE)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        {pages.map((number) => (
          <button
            key={number}
            type="button"
            aria-label={`Página ${number}`}
            aria-current={number === page.page ? 'page' : undefined}
            onClick={() => onChange(number)}
            className={cn(
              PAGE_BUTTON,
              number === page.page ? 'border-foreground bg-foreground text-background' : IDLE,
            )}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          aria-label="Próxima página"
          disabled={page.page === page.pageCount}
          onClick={() => onChange(page.page + 1)}
          className={cn(PAGE_BUTTON, IDLE)}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </nav>
  );
}
