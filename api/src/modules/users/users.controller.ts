import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import { UpdateMeDto } from './dto/update-me.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UpdateWorkoutGoalDto } from './dto/update-workout-goal.dto.js';
import {
  PrivateUserResponseDto,
  type UserResponseDto,
  userResponseFor,
} from './dto/user-response.dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async findMe(@CurrentUser() user: AuthUser): Promise<PrivateUserResponseDto> {
    return new PrivateUserResponseDto(await this.usersService.findById(user.id));
  }

  // Declarada antes de `PATCH /users/:id` para que "me" não seja lido como id.
  @Patch('me')
  async updateMe(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateMeDto,
  ): Promise<PrivateUserResponseDto> {
    return new PrivateUserResponseDto(await this.usersService.updateProfile(user.id, dto));
  }

  @Get()
  @Roles([UserRole.Admin, UserRole.Instructor])
  async findAll(
    @CurrentUser() viewer: AuthUser,
    @Query() query: QueryUsersDto,
  ): Promise<UserResponseDto[]> {
    const users = await this.usersService.findAll(viewer, query);
    return users.map((user) => userResponseFor(viewer, user));
  }

  @Post()
  @Roles([UserRole.Admin])
  async create(@Body() dto: CreateUserDto): Promise<PrivateUserResponseDto> {
    return new PrivateUserResponseDto(await this.usersService.create(dto));
  }

  @Patch(':id/workout-goal')
  @Roles([UserRole.Instructor, UserRole.Admin])
  async updateWorkoutGoal(
    @CurrentUser() viewer: AuthUser,
    @IdParam() id: string,
    @Body() dto: UpdateWorkoutGoalDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.updateWorkoutGoal(id, dto.monthlyWorkoutGoal);
    return userResponseFor(viewer, user);
  }

  @Patch(':id')
  @Roles([UserRole.Admin])
  async update(
    @CurrentUser() user: AuthUser,
    @IdParam() id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<PrivateUserResponseDto> {
    return new PrivateUserResponseDto(await this.usersService.update(user, id, dto));
  }
}
