import Link from 'next/link';
import type { ReactElement } from 'react';
import { initials } from '@/lib/format';
import { PRIMARY_LINK_CLASSES } from '../constants/link-classes';
import type { StudentRow as StudentRowData } from '../utils/student-rows';

const WORKOUT_COUNT_FORMATTER = new Intl.NumberFormat('pt-BR');

type StudentRowProps = {
  row: StudentRowData;
};

export function StudentRow({ row }: StudentRowProps): ReactElement {
  const { student, workoutCount } = row;
  const workoutLabel = workoutCount === 1 ? 'ficha' : 'fichas';
  const countText = `${WORKOUT_COUNT_FORMATTER.format(workoutCount)} ${workoutLabel}`;

  return (
    <tr className="border-t border-border">
      <td className="w-full max-w-0 px-3 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface-2 text-xs font-semibold text-foreground sm:size-10"
          >
            {initials(student.name)}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold text-foreground">{student.name}</span>
            <span className="truncate text-sm text-muted">{student.email}</span>
            {/* Em telas estreitas a coluna Fichas some; a contagem continua visível aqui. */}
            <span className="text-xs text-muted tabular-nums sm:hidden">{countText}</span>
          </div>
        </div>
      </td>
      <td className="hidden px-6 py-3 text-sm whitespace-nowrap text-foreground tabular-nums sm:table-cell">
        {countText}
      </td>
      <td className="px-3 py-3 text-right whitespace-nowrap sm:px-6">
        <Link
          href={`/instrutor/alunos/${student.id}`}
          aria-label={`Ver fichas de ${student.name}`}
          className={PRIMARY_LINK_CLASSES}
        >
          Ver fichas
        </Link>
      </td>
    </tr>
  );
}
