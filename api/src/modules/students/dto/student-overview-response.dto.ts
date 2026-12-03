import type { SubscriptionStatus } from '../../subscriptions/subscription-status.js';
import type { StudentOverview } from '../student-overview.js';

export class StudentOverviewResponseDto {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly isActive: boolean;
  readonly birthDate: string | null;
  readonly monthlyWorkoutGoal: number | null;
  readonly planName: string | null;
  readonly subscriptionStatus: SubscriptionStatus | null;
  readonly workoutCount: number;
  readonly workoutsUpdatedAt: Date | null;
  readonly lastTrainedAt: Date | null;
  readonly recentTrainingDays: number;

  constructor(overview: StudentOverview) {
    this.id = overview.id;
    this.name = overview.name;
    this.email = overview.email;
    this.isActive = overview.isActive;
    this.birthDate = overview.birthDate;
    this.monthlyWorkoutGoal = overview.monthlyWorkoutGoal;
    this.planName = overview.planName;
    this.subscriptionStatus = overview.subscriptionStatus;
    this.workoutCount = overview.workoutCount;
    this.workoutsUpdatedAt = overview.workoutsUpdatedAt;
    this.lastTrainedAt = overview.lastTrainedAt;
    this.recentTrainingDays = overview.recentTrainingDays;
  }
}
