import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { AssessmentsService } from './assessments.service.js';
import { AssessmentResponseDto } from './dto/assessment-response.dto.js';
import { CreateAssessmentDto } from './dto/create-assessment.dto.js';
import { QueryAssessmentsDto } from './dto/query-assessments.dto.js';

@Controller('assessments')
export class AssessmentsController {
  constructor(private readonly assessmentsService: AssessmentsService) {}

  @Post()
  @Roles([UserRole.Instructor, UserRole.Admin])
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateAssessmentDto,
  ): Promise<AssessmentResponseDto> {
    return new AssessmentResponseDto(await this.assessmentsService.create(user, dto));
  }

  @Get('me')
  @Roles([UserRole.Student])
  async findMine(@CurrentUser() user: AuthUser): Promise<AssessmentResponseDto[]> {
    const assessments = await this.assessmentsService.findByStudent(user.id);
    return assessments.map((assessment) => new AssessmentResponseDto(assessment));
  }

  @Get()
  @Roles([UserRole.Instructor, UserRole.Admin])
  async findByStudent(@Query() query: QueryAssessmentsDto): Promise<AssessmentResponseDto[]> {
    const assessments = await this.assessmentsService.findByStudent(query.studentId);
    return assessments.map((assessment) => new AssessmentResponseDto(assessment));
  }

  @Delete(':id')
  @Roles([UserRole.Instructor, UserRole.Admin])
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@IdParam() id: string): Promise<void> {
    return this.assessmentsService.remove(id);
  }
}
