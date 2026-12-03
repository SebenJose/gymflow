import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { SetInstructorUnitsDto } from './dto/set-instructor-units.dto.js';
import { UnitResponseDto } from './dto/unit-response.dto.js';
import type { Unit } from './entities/unit.entity.js';
import { InstructorUnitsService } from './instructor-units.service.js';

/** Unidades de cada instrutor, sob `users/` (o módulo de usuários não conhece unidades). */
@Controller('users')
export class InstructorUnitsController {
  constructor(private readonly instructorUnitsService: InstructorUnitsService) {}

  /** Declarada antes de `:id/units`, que recusaria "me" como identificador. */
  @Get('me/units')
  @Roles([UserRole.Instructor])
  async findMine(@CurrentUser() user: AuthUser): Promise<UnitResponseDto[]> {
    return toResponse(await this.instructorUnitsService.findMine(user.id));
  }

  @Get(':id/units')
  @Roles([UserRole.Admin])
  async findForUser(@IdParam() id: string): Promise<UnitResponseDto[]> {
    return toResponse(await this.instructorUnitsService.findForUser(id));
  }

  @Put(':id/units')
  @Roles([UserRole.Admin])
  async replace(
    @IdParam() id: string,
    @Body() dto: SetInstructorUnitsDto,
  ): Promise<UnitResponseDto[]> {
    return toResponse(await this.instructorUnitsService.replace(id, dto.unitIds));
  }
}

function toResponse(units: readonly Unit[]): UnitResponseDto[] {
  return units.map((unit) => new UnitResponseDto(unit));
}
