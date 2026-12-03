import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { UsersModule } from '../users/users.module.js';
import { CompletionsController } from './completions.controller.js';
import { CompletionsRepository } from './completions.repository.js';
import { CompletionsService } from './completions.service.js';
import { CompletedSet } from './entities/completed-set.entity.js';
import { ExerciseCompletion } from './entities/exercise-completion.entity.js';
import { WorkoutSession } from './entities/workout-session.entity.js';
import { WorkoutExercise } from './entities/workout-exercise.entity.js';
import { Workout } from './entities/workout.entity.js';
import { SessionsController } from './sessions.controller.js';
import { SessionsRepository } from './sessions.repository.js';
import { SessionsService } from './sessions.service.js';
import { WorkoutsController } from './workouts.controller.js';
import { WorkoutsRepository } from './workouts.repository.js';
import { WorkoutsService } from './workouts.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Workout,
      WorkoutExercise,
      ExerciseCompletion,
      CompletedSet,
      WorkoutSession,
    ]),
    UsersModule,
    ClockModule,
  ],
  controllers: [WorkoutsController, CompletionsController, SessionsController],
  providers: [
    WorkoutsService,
    WorkoutsRepository,
    CompletionsService,
    CompletionsRepository,
    SessionsService,
    SessionsRepository,
  ],
  exports: [WorkoutsService],
})
export class WorkoutsModule {}
