import type { ReactElement } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { formatDayMonth } from '../utils/day-labels';

type InstructorBannerProps = {
  instructorName: string;
  // Dia (AAAA-MM-DD) da alteração mais recente nas fichas.
  lastUpdatedOn: string;
  nextAssessmentOn: string | undefined;
};

// "Rafael Souza é seu instrutor", com a última atualização das fichas e a próxima reavaliação.
export function InstructorBanner({
  instructorName,
  lastUpdatedOn,
  nextAssessmentOn,
}: InstructorBannerProps): ReactElement {
  const details = [`Última atualização das fichas em ${formatDayMonth(lastUpdatedOn)}`];
  if (nextAssessmentOn !== undefined) {
    details.push(`Próxima reavaliação em ${formatDayMonth(nextAssessmentOn)}`);
  }

  return (
    <Card className="flex items-center gap-4 py-4">
      <Avatar name={instructorName} size="md" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-[15px] font-semibold text-foreground">
          {`${instructorName} é seu instrutor`}
        </p>
        <p className="text-sm text-muted">{details.join(' · ')}</p>
      </div>
    </Card>
  );
}
