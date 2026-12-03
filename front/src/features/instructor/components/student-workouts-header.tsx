import { Plus } from 'lucide-react';
import type { ReactElement, Ref } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/link-button';
import { PageHeader } from '@/components/ui/page-header';
import type { Student } from '../schemas/student-schema';
import { studentStatusView } from '../utils/student-status';

type StudentWorkoutsHeaderProps = {
  student: Student;
  // Alvo estável de foco (ex.: após uma exclusão), já que o botão que tinha o foco some.
  headingRef: Ref<HTMLHeadingElement>;
};

export function StudentWorkoutsHeader({
  student,
  headingRef,
}: StudentWorkoutsHeaderProps): ReactElement {
  const status = studentStatusView(student);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Fichas de ${student.name}`}
        titleRef={headingRef}
        actions={
          <LinkButton href={`/instrutor/fichas/nova?alunoId=${student.id}`} variant="primary">
            <Plus aria-hidden="true" className="size-4" />
            Nova ficha
          </LinkButton>
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={student.name} size="xl" bordered />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-base font-semibold text-foreground">{student.name}</p>
              <Badge tone={status.tone} dot>
                {status.label}
              </Badge>
            </div>
            <p className="truncate text-sm text-muted">
              {[student.planName ?? 'Sem plano', student.email].join(' · ')}
            </p>
          </div>
        </div>
        <dl className="flex flex-col gap-1 rounded-xl bg-surface-2 px-4 py-3">
          <dt className="text-xs text-muted">Treinos (30d)</dt>
          <dd className="text-lg font-semibold text-foreground tabular-nums">
            {student.recentTrainingDays}
          </dd>
        </dl>
      </div>
    </div>
  );
}
