'use client';

import { Plus } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useStudentAssessments } from '../hooks/use-student-assessments';
import { summarizeAssessments } from '../utils/assessment-summary';
import { AssessmentFormDialog } from './assessment-form-dialog';
import { AssessmentList } from './assessment-list';
import { AssessmentSummaryCards } from './assessment-summary-cards';

type StudentAssessmentsSectionProps = {
  studentId: string;
};

// Avaliações físicas do aluno na tela da equipe: resumo, histórico e "Nova avaliação".
export function StudentAssessmentsSection({
  studentId,
}: StudentAssessmentsSectionProps): ReactElement {
  const { list, creation } = useStudentAssessments(studentId);

  return (
    <Card>
      <section aria-labelledby="assessments-title" className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="assessments-title" className="text-base font-semibold text-foreground">
            Avaliações físicas
          </h2>
          <Button variant="secondary" onClick={creation.open}>
            <Plus aria-hidden="true" className="size-4" />
            Nova avaliação
          </Button>
        </div>
        {list.error !== undefined ? (
          <ErrorState message="Não foi possível carregar as avaliações" onRetry={list.reload} />
        ) : list.data === undefined ? (
          <div role="status" className="flex flex-col gap-3">
            <span className="sr-only">Carregando as avaliações</span>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <>
            <AssessmentSummaryCards summary={summarizeAssessments(list.data)} />
            <AssessmentList assessments={list.data} />
          </>
        )}
      </section>
      <AssessmentFormDialog creation={creation} />
    </Card>
  );
}
