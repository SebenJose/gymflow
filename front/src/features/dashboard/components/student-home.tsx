'use client';

import type { ReactElement } from 'react';
import { useStudentHome } from '../hooks/use-student-home';
import { workoutActionLabel } from '../utils/today-workout';
import { GreetingHeader } from './greeting-header';
import { MonthlyFrequency } from './monthly-frequency';
import { SubscriptionBanner } from './subscription-banner';
import { TodayWorkoutCard } from './today-workout-card';
import { UpcomingClasses } from './upcoming-classes';

// Compõe os blocos; cada um tem o próprio carregamento e erro.
export function StudentHome(): ReactElement {
  const home = useStudentHome();

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <GreetingHeader
        today={home.today}
        firstName={home.firstName}
        weeklyTrainedDays={home.weeklyTrainedDays}
        workoutShortcut={
          home.todayWorkout === undefined
            ? undefined
            : {
                href: `/treinos/${home.todayWorkout.workout.id}`,
                label: workoutActionLabel(home.todayWorkout),
              }
        }
      />
      <TodayWorkoutCard
        today={home.today}
        workouts={home.workouts}
        monthCompletions={home.monthCompletions}
        openSession={home.openSession}
        summary={home.todayWorkout}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
        <MonthlyFrequency
          today={home.today}
          completions={home.monthCompletions}
          monthlyGoal={home.monthlyGoal}
        />
        <UpcomingClasses today={home.today} upcoming={home.upcomingClasses} />
      </div>
      <SubscriptionBanner subscription={home.subscription} />
    </div>
  );
}
