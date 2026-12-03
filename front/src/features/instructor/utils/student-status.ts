import type { BadgeTone } from '@/components/ui/badge';
import type { Student } from '../schemas/student-schema';

type StatusView = { label: string; tone: BadgeTone };

const STATUS_VIEWS: Record<NonNullable<Student['subscriptionStatus']>, StatusView> = {
  active: { label: 'Ativa', tone: 'success' },
  suspended: { label: 'Suspensa', tone: 'neutral' },
  cancelled: { label: 'Cancelada', tone: 'danger' },
};

const NO_SUBSCRIPTION: StatusView = { label: 'Sem matrícula', tone: 'neutral' };

/** Situação da matrícula do aluno, como no selo do protótipo ("Ativa"). */
export function studentStatusView(student: Student): StatusView {
  return student.subscriptionStatus === null
    ? NO_SUBSCRIPTION
    : STATUS_VIEWS[student.subscriptionStatus];
}
