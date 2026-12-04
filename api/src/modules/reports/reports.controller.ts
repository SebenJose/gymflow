import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../common/types/user-role.js';
import { OverviewResponseDto } from './dto/overview-response.dto.js';
import { QueryOverviewDto } from './dto/query-overview.dto.js';
import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('overview')
  @Roles([UserRole.Admin])
  async overview(@Query() query: QueryOverviewDto): Promise<OverviewResponseDto> {
    return new OverviewResponseDto(await this.reportsService.overview(query));
  }
}
