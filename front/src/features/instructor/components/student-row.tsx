import { TriangleAlert } from 'lucide-react';
import type { ReactElement } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { LinkButton } from '@/components/ui/link-button';
import type { Student } from '../schemas/student-schema';
import { formatLastTrained, formatWorkoutCount, isInactive } from '../utils/student-activity';
import { StudentFrequency } from './student-frequency';

type StudentRowProps = {
  student: Student;
  today: string;
};

const CELL = 'hidden px-6 py-3 text-sm whitespace-nowrap text-foreground tabular-nums';

export function StudentRow({ student, today }: StudentRowProps): ReactElement {
  const countText = formatWorkoutCount(student.workoutCount);
  const isAlert = isInactive(student, today);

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
      <td className={`${CELL} lg:table-cell`}>{student.planName ?? 'Sem plano'}</td>
      <td className={`${CELL} sm:table-cell`}>{countText}</td>
      <td className={`${CELL} md:table-cell`}>
        <span className={`inline-flex items-center gap-1.5 ${isAlert ? 'text-danger' : ''}`}>
          {isAlert ? <TriangleAlert aria-hidden="true" className="size-3.5" /> : null}
          {formatLastTrained(student.lastTrainedAt, today)}
        </span>
      </td>
      <td className={`${CELL} lg:table-cell`}>
        <StudentFrequency days={student.recentTrainingDays} isAlert={isAlert} />
      </td>
      <td className="px-3 py-3 text-right whitespace-nowrap sm:px-6">
        <LinkButton
          href={`/instrutor/alunos/${student.id}`}
          aria-label={`Ver fichas de ${student.name}`}
          variant="ghost"
        >
          Ver fichas
        </LinkButton>
      </td>
    </tr>
  );
}
