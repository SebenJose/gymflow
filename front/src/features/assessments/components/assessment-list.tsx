import { ClipboardList } from 'lucide-react';
import type { ReactElement } from 'react';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/lib/format';
import type { Assessment } from '../schemas/assessment-schema';
import { describeMeasures } from '../utils/assessment-summary';

type AssessmentListProps = {
  assessments: Assessment[];
};

export function AssessmentList({ assessments }: AssessmentListProps): ReactElement {
  if (assessments.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Nenhuma avaliação registrada"
        description="As avaliações físicas do aluno aparecem aqui."
      />
    );
  }
  return (
    <ul className="flex flex-col divide-y divide-border">
      {assessments.map((assessment) => (
        <li key={assessment.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-foreground">
              {describeMeasures(assessment)}
            </span>
            <span className="shrink-0 text-xs text-muted">{formatDate(assessment.assessedOn)}</span>
          </div>
          {assessment.notes === null ? null : (
            <p className="text-sm text-muted">{assessment.notes}</p>
          )}
          {assessment.assessor === null ? null : (
            <p className="text-xs text-muted">Avaliado por {assessment.assessor.name}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
