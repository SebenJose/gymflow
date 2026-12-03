import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { InstructorUnit } from './entities/instructor-unit.entity.js';
import { Unit } from './entities/unit.entity.js';
import { InstructorUnitsController } from './instructor-units.controller.js';
import { InstructorUnitsRepository } from './instructor-units.repository.js';
import { InstructorUnitsService } from './instructor-units.service.js';
import { UnitsController } from './units.controller.js';
import { UnitsRepository } from './units.repository.js';
import { UnitsService } from './units.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Unit, InstructorUnit]), UsersModule],
  controllers: [UnitsController, InstructorUnitsController],
  providers: [UnitsService, UnitsRepository, InstructorUnitsService, InstructorUnitsRepository],
  exports: [UnitsService],
})
export class UnitsModule {}
