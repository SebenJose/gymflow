import { Controller, Get } from '@nestjs/common';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../common/types/user-role.js';
import { StudentOverviewResponseDto } from './dto/student-overview-response.dto.js';
import { StudentsService } from './students.service.js';

@Controller('students')
@Roles([UserRole.Instructor, UserRole.Admin])
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  async findAll(): Promise<StudentOverviewResponseDto[]> {
    const overviews = await this.studentsService.findAll();
    return overviews.map((overview) => new StudentOverviewResponseDto(overview));
  }

  @Get(':id')
  async findOne(@IdParam() id: string): Promise<StudentOverviewResponseDto> {
    return new StudentOverviewResponseDto(await this.studentsService.findOne(id));
  }
}
