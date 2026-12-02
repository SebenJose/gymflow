import { Plus } from 'lucide-react';
import type { ReactElement, Ref } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { LinkButton } from '@/components/ui/link-button';
import { PageHeader } from '@/components/ui/page-header';
import type { Student } from '../schemas/student-schema';

type StudentWorkoutsHeaderProps = {
  student: Student;
  // Alvo estável de foco (ex.: após uma exclusão), já que o botão que tinha o foco some.
  headingRef: Ref<HTMLHeadingElement>;
};

export function StudentWorkoutsHeader({
  student,
  headingRef,
}: StudentWorkoutsHeaderProps): ReactElement {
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
      <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-surface p-5">
        <Avatar name={student.name} size="xl" bordered />
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-base font-semibold text-foreground">{student.name}</p>
          <p className="truncate text-sm text-muted">{student.email}</p>
        </div>
      </div>
    </div>
  );
}
