import { Plus } from 'lucide-react';
import type { ReactElement, Ref } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { LinkButton } from '@/components/ui/link-button';
import type { Student } from '../schemas/student-schema';

type StudentWorkoutsHeaderProps = {
  student: Student;
  workoutCount: number;
  // Alvo estável de foco (ex.: após uma exclusão), já que o botão que tinha o foco some.
  headingRef: Ref<HTMLHeadingElement>;
};

export function StudentWorkoutsHeader({
  student,
  workoutCount,
  headingRef,
}: StudentWorkoutsHeaderProps): ReactElement {
  const workoutLabel = workoutCount === 1 ? 'ficha' : 'fichas';

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="rounded-md text-2xl font-semibold break-words text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary md:text-[32px]"
          >
            Fichas de {student.name}
          </h1>
          <p className="text-sm text-muted">
            {workoutCount} {workoutLabel} de treino
          </p>
        </div>
        <LinkButton href={`/instrutor/fichas/nova?alunoId=${student.id}`} variant="primary">
          <Plus aria-hidden="true" className="size-4" />
          Nova ficha
        </LinkButton>
      </header>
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
