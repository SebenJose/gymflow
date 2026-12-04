import type { ReactElement } from 'react';
import type { AssessmentSummary } from '@/features/assessments';
import type { UseWorkoutGoalEditorResult } from '../hooks/use-workout-goal-editor';
import type { Student } from '../schemas/student-schema';
import { formatShortDay } from '../utils/student-profile';
import { EditStatButton } from './edit-stat-button';
import { StudentStats } from './student-stats';
import { WorkoutGoalDialog } from './workout-goal-dialog';

type StudentHeaderStatsProps = {
  student: Student;
  // `undefined` enquanto as avaliações carregam (ou se falharam): as datas viram traço.
  assessments: AssessmentSummary | undefined;
  goalEditor: UseWorkoutGoalEditorResult;
};

// Treinos, datas de avaliação e meta do mês, com o diálogo que edita a meta.
export function StudentHeaderStats({
  student,
  assessments,
  goalEditor,
}: StudentHeaderStatsProps): ReactElement {
  const goal = student.monthlyWorkoutGoal;
  return (
    <>
      <StudentStats
        stats={[
          { label: 'Treinos (30d)', value: String(student.recentTrainingDays) },
          { label: 'Última avaliação', value: formatShortDay(assessments?.lastOn) },
          { label: 'Próxima reavaliação', value: formatShortDay(assessments?.nextOn) },
          {
            label: 'Meta do mês',
            value: goal === null ? '—' : `${goal} treinos`,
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
