import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { UsersModule } from '../users/users.module.js';
import { AssessmentsController } from './assessments.controller.js';
import { AssessmentsRepository } from './assessments.repository.js';
import { AssessmentsService } from './assessments.service.js';
import { PhysicalAssessment } from './entities/physical-assessment.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([PhysicalAssessment]), UsersModule, ClockModule],
  controllers: [AssessmentsController],
  providers: [AssessmentsService, AssessmentsRepository],
})
export class AssessmentsModule {}
