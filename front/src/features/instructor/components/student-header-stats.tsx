import type { ReactElement } from 'react';
import type { AssessmentSummary } from '@/features/assessments';
import type { UseWorkoutGoalEditorResult } from '../hooks/use-workout-goal-editor';
import type { Student } from '../schemas/student-schema';
import { formatShortDay, formatWorkoutCount } from '../utils/student-profile';
import { EditStatButton } from './edit-stat-button';
import { StudentStats } from './student-stats';
import { WorkoutGoalDialog } from './workout-goal-dialog';

type StudentHeaderStatsProps = {
  student: Student;
  // `undefined` enquanto as avaliações carregam (ou se falharam): as datas viram traço.
  assessments: AssessmentSummary | undefined;
  goalEditor: UseWorkoutGoalEditorResult;
  today: string;
};

// Treinos, datas de avaliação e meta do mês, com o diálogo que edita a meta.
export function StudentHeaderStats({
  student,
  assessments,
  goalEditor,
  today,
}: StudentHeaderStatsProps): ReactElement {
  const { goal } = goalEditor;
  return (
    <>
      <StudentStats
        stats={[
          { label: 'Treinos (30d)', value: String(student.recentTrainingDays) },
          { label: 'Última avaliação', value: formatShortDay(assessments?.lastOn, today) },
          { label: 'Próxima reavaliação', value: formatShortDay(assessments?.nextOn, today) },
          {
            label: 'Meta do mês',
            value: goal === null ? '—' : formatWorkoutCount(goal),
            action: (
              <EditStatButton
                label={goal === null ? 'Definir a meta do mês' : 'Alterar a meta do mês'}
                onClick={goalEditor.open}
              />
            ),
          },
        ]}
      />
      <WorkoutGoalDialog editor={goalEditor} hasGoal={goal !== null} />
    </>
  );
}
