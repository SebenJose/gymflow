import type { ReactElement } from 'react';
import type { AssessmentSummary } from '../utils/assessment-summary';
import { AssessmentSummaryItem } from './assessment-summary-item';

type AssessmentSummaryCardsProps = {
  summary: AssessmentSummary;
};

// "Última avaliação" e "Próxima reavaliação", como no protótipo.
export function AssessmentSummaryCards({ summary }: AssessmentSummaryCardsProps): ReactElement {
  return (
    <dl className="grid grid-cols-2 gap-3">
      <AssessmentSummaryItem label="Última avaliação" date={summary.lastOn} />
      <AssessmentSummaryItem label="Próxima reavaliação" date={summary.nextOn} />
    </dl>
  );
}
