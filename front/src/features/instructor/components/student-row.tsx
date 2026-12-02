import type { ReactElement } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { LinkButton } from '@/components/ui/link-button';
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
          <Avatar name={student.name} size="sm" bordered className="sm:size-10" />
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
        <LinkButton
          href={`/instrutor/alunos/${student.id}`}
          aria-label={`Ver fichas de ${student.name}`}
          variant="primary"
        >
          Ver fichas
        </LinkButton>
      </td>
    </tr>
  );
}
