'use client';

import { useState, type ReactElement, type Ref } from 'react';
import { summarizeAssessments, type UseStudentAssessmentsResult } from '@/features/assessments';
import type { Workout } from '@/features/workouts';
import { getAcademyToday } from '@/lib/academy-time';
import type { UseWorkoutGoalEditorResult } from '../hooks/use-workout-goal-editor';
import type { Student } from '../schemas/student-schema';
import { describeStudentProfile, studentObjective } from '../utils/student-profile';
import { StudentHeaderStats } from './student-header-stats';
import { StudentWorkoutsHeader } from './student-workouts-header';

type StudentProfileHeaderProps = {
  student: Student;
  // Fichas visíveis, na ordem: o objetivo vem da primeira que tiver um.
  workouts: readonly Workout[];
  assessments: UseStudentAssessmentsResult;
  goalEditor: UseWorkoutGoalEditorResult;
  headingRef: Ref<HTMLHeadingElement>;
};

// Título, cartão do aluno (plano, idade, objetivo) e os números do cartão.
export function StudentProfileHeader({
  student,
  workouts,
  assessments,
  goalEditor,
  headingRef,
}: StudentProfileHeaderProps): ReactElement {
  const [today] = useState(getAcademyToday);
  const list = assessments.list.data;
  return (
    <StudentWorkoutsHeader
      student={student}
      profile={describeStudentProfile(student, studentObjective(workouts), today)}
      headingRef={headingRef}
      stats={
        <StudentHeaderStats
          student={student}
          assessments={list === undefined ? undefined : summarizeAssessments(list)}
          goalEditor={goalEditor}
          today={today}
        />
      }
    />
  );
}
