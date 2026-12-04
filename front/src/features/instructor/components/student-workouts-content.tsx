'use client';

import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { useBreadcrumbTrail } from '@/components/layout/use-breadcrumb-trail';
import { ErrorState } from '@/components/ui/error-state';
import { StudentAssessmentsSection, useStudentAssessments } from '@/features/assessments';
import { StudentAttendanceSection } from '@/features/attendance';
import { useRecentExecutions } from '../hooks/use-recent-executions';
import { useStudent } from '../hooks/use-student';
import { useStudentWorkouts } from '../hooks/use-student-workouts';
import { useWorkoutDeletion } from '../hooks/use-workout-deletion';
import { useWorkoutGoalEditor } from '../hooks/use-workout-goal-editor';
import { DeleteWorkoutDialog } from './delete-workout-dialog';
import { RecentExecutionsCard } from './recent-executions-card';
import { StudentProfileHeader } from './student-profile-header';
import { StudentNotFound } from './student-not-found';
import { StudentWorkoutsList } from './student-workouts-list';
import { StudentWorkoutsSkeleton } from './student-workouts-skeleton';
import { STUDENTS_HREF } from '../constants/routes';
import type { Workout } from '@/features/workouts';

const NO_WORKOUTS: readonly Workout[] = [];

type StudentWorkoutsContentProps = {
  studentId: string;
};

// Só aparece conteúdo quando aluno e fichas chegaram: nenhuma contagem falsa antes disso.
// Quem usa remonta com `key={studentId}` ao trocar de aluno: as cargas não mudam sozinhas.
export function StudentWorkoutsContent({ studentId }: StudentWorkoutsContentProps): ReactElement {
  const student = useStudent(studentId);
  const workouts = useStudentWorkouts(studentId);
  useBreadcrumbTrail(
    student.data
      ? [{ label: 'Alunos', href: STUDENTS_HREF }, { label: student.data.name }]
      : undefined,
  );
  // Fichas excluídas somem já na tela: enquanto a lista recarrega, nenhuma pode ser aberta de novo.
  // Acumula: com recargas atrasadas, excluir A e depois B não pode fazer A reaparecer.
  const [removedIds, setRemovedIds] = useState<readonly string[]>([]);
  // Ref e não estado: o foco é um efeito único, depois que a recarga tirar a ficha da lista.
  const pendingFocusId = useRef<string | undefined>(undefined);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const deletion = useWorkoutDeletion((workoutId) => {
    setRemovedIds((ids) => [...ids, workoutId]);
    pendingFocusId.current = workoutId;
    workouts.reload();
  });
  const workoutList = workouts.data;
  const assessments = useStudentAssessments(studentId);
  const recent = useRecentExecutions(studentId, workoutList ?? NO_WORKOUTS);
  const goalEditor = useWorkoutGoalEditor(
    studentId,
    student.data?.monthlyWorkoutGoal ?? null,
    student.reload,
  );

  // Depois que a recarga termina, o foco vai para o título (o botão de origem já não existe).
  useEffect(() => {
    const focusId = pendingFocusId.current;
    if (focusId === undefined || workoutList === undefined) return;
    if (workoutList.some((workout) => workout.id === focusId)) return;
    pendingFocusId.current = undefined;
    headingRef.current?.focus();
  }, [workoutList]);

  const error = student.error ?? workouts.error;
  const reloadAll = (): void => {
    student.reload();
    workouts.reload();
  };

  if (error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar as fichas do aluno" onRetry={reloadAll} />
      </Card>
    );
  }
  if (student.data === undefined || workoutList === undefined) return <StudentWorkoutsSkeleton />;
  if (student.data === null) return <StudentNotFound />;

  const visibleWorkouts = workoutList.filter((workout) => !removedIds.includes(workout.id));

  return (
    <div className="flex flex-col gap-6">
      <StudentProfileHeader
        student={student.data}
        workouts={visibleWorkouts}
        assessments={assessments}
        goalEditor={goalEditor}
        headingRef={headingRef}
      />
      <StudentWorkoutsList
        studentId={studentId}
        hasEverTrained={student.data.lastTrainedAt !== null}
        workouts={visibleWorkouts}
        onOutdated={workouts.reload}
        onDelete={deletion.request}
      />
      <RecentExecutionsCard firstName={student.data.name.split(' ')[0] ?? ''} recent={recent} />
      <StudentAssessmentsSection assessments={assessments} />
      <StudentAttendanceSection studentId={studentId} />
      <DeleteWorkoutDialog
        isOpen={deletion.isDialogOpen}
        workoutName={deletion.target?.name ?? ''}
        isDeleting={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={deletion.confirm}
      />
    </div>
  );
}
