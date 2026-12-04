import { Plus } from 'lucide-react';
import type { ReactElement, ReactNode, Ref } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/link-button';
import { PageHeader } from '@/components/ui/page-header';
import type { Student } from '../schemas/student-schema';
import { studentStatusView } from '../utils/student-status';

type StudentWorkoutsHeaderProps = {
  student: Student;
  // "Anual · 29 anos · objetivo: hipertrofia".
  profile: string;
  // Números do cartão (treinos, avaliações, meta), montados pela página.
  stats: ReactNode;
  // Alvo estável de foco (ex.: após uma exclusão), já que o botão que tinha o foco some.
  headingRef: Ref<HTMLHeadingElement>;
};

export function StudentWorkoutsHeader({
  student,
  profile,
  stats,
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
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-border bg-surface p-5">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={student.name} size="xl" bordered />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-base font-semibold text-foreground">{student.name}</p>
              <Badge tone={status.tone} dot>
                {status.label}
              </Badge>
            </div>
            <p className="text-sm text-muted">{profile}</p>
          </div>
        </div>
        {stats}
      </div>
    </div>
  );
}
