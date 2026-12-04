import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  CurrentUser,
  OptionalCurrentUser,
} from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { OptionalAuth } from '../../common/decorators/optional-auth.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { CreateUnitDto } from './dto/create-unit.dto.js';
import { QueryUnitsDto } from './dto/query-units.dto.js';
import { UnitInstructorResponseDto } from './dto/unit-instructor-response.dto.js';
import { UnitResponseDto } from './dto/unit-response.dto.js';
import { UpdateUnitDto } from './dto/update-unit.dto.js';
import { InstructorUnitsService } from './instructor-units.service.js';
import { UnitsService } from './units.service.js';

@Controller('units')
export class UnitsController {
  constructor(
    private readonly unitsService: UnitsService,
    private readonly instructorUnitsService: InstructorUnitsService,
  ) {}

  /** Público (a landing e a contratação listam as unidades); `includeInactive` só para admin. */
  @Get()
  @OptionalAuth()
  async findAll(
    @OptionalCurrentUser() user: AuthUser | undefined,
    @Query() query: QueryUnitsDto,
  ): Promise<UnitResponseDto[]> {
    const units = await this.unitsService.findAll(user, query.includeInactive ?? false);
    return units.map((unit) => new UnitResponseDto(unit));
  }

  @Get(':id')
  @OptionalAuth()
  async findOne(
    @OptionalCurrentUser() user: AuthUser | undefined,
    @IdParam() id: string,
  ): Promise<UnitResponseDto> {
    return new UnitResponseDto(await this.unitsService.findOne(user, id));
  }

  /** Quem pode dar aula na unidade (formulário de aula da equipe). */
  @Get(':id/instructors')
  @Roles([UserRole.Admin, UserRole.Instructor])
  async findInstructors(
    @CurrentUser() viewer: AuthUser,
    @IdParam() id: string,
  ): Promise<UnitInstructorResponseDto[]> {
    const instructors = await this.instructorUnitsService.findInstructors(viewer, id);
    return instructors.map((instructor) => new UnitInstructorResponseDto(instructor));
  }

  @Post()
  @Roles([UserRole.Admin])
  async create(@Body() dto: CreateUnitDto): Promise<UnitResponseDto> {
    return new UnitResponseDto(await this.unitsService.create(dto));
  }

  @Patch(':id')
  @Roles([UserRole.Admin])
  async update(@IdParam() id: string, @Body() dto: UpdateUnitDto): Promise<UnitResponseDto> {
    return new UnitResponseDto(await this.unitsService.update(id, dto));
  }

  @Delete(':id')
  @Roles([UserRole.Admin])
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@IdParam() id: string): Promise<void> {
    return this.unitsService.remove(id);
  }
}
