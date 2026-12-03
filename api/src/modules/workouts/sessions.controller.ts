import { Controller, Get, HttpCode, HttpStatus, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { QuerySessionsDto } from './dto/query-sessions.dto.js';
import { SessionResponseDto } from './dto/session-response.dto.js';
import type { SessionFilter } from './sessions.repository.js';
import { SessionsService } from './sessions.service.js';

function toFilter(query: QuerySessionsDto, studentId?: string): SessionFilter {
  return {
    ...(query.from !== undefined && { from: query.from }),
    ...(query.to !== undefined && { to: query.to }),
    ...(studentId !== undefined && { studentId }),
  };
}

@Controller()
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('workouts/:id/sessions')
  @Roles([UserRole.Student])
  async start(
    @CurrentUser() user: AuthUser,
    @IdParam() workoutId: string,
  ): Promise<SessionResponseDto> {
    return new SessionResponseDto(await this.sessionsService.start(user, workoutId));
  }

  /** Treino em aberto do aluno; `data: null` quando não há nenhum. */
  @Get('sessions/me/open')
  @Roles([UserRole.Student])
  async findOpen(@CurrentUser() user: AuthUser): Promise<SessionResponseDto | null> {
    const session = await this.sessionsService.findOpen(user);
    return session === null ? null : new SessionResponseDto(session);
  }

  @Get('sessions/me')
  @Roles([UserRole.Student])
  async findMine(
    @CurrentUser() user: AuthUser,
    @Query() query: QuerySessionsDto,
  ): Promise<SessionResponseDto[]> {
    const sessions = await this.sessionsService.findHistory(toFilter(query, user.id));
    return sessions.map((session) => new SessionResponseDto(session));
  }

  @Get('sessions')
  @Roles([UserRole.Instructor, UserRole.Admin])
  async findAll(@Query() query: QuerySessionsDto): Promise<SessionResponseDto[]> {
    const sessions = await this.sessionsService.findHistory(toFilter(query, query.studentId));
    return sessions.map((session) => new SessionResponseDto(session));
  }

  @Post('sessions/:id/pause')
  @Roles([UserRole.Student])
  @HttpCode(HttpStatus.OK)
  async pause(@CurrentUser() user: AuthUser, @IdParam() id: string): Promise<SessionResponseDto> {
    return new SessionResponseDto(await this.sessionsService.pause(user, id));
  }

  @Post('sessions/:id/resume')
  @Roles([UserRole.Student])
  @HttpCode(HttpStatus.OK)
  async resume(@CurrentUser() user: AuthUser, @IdParam() id: string): Promise<SessionResponseDto> {
    return new SessionResponseDto(await this.sessionsService.resume(user, id));
  }

  @Post('sessions/:id/finish')
  @Roles([UserRole.Student])
  @HttpCode(HttpStatus.OK)
  async finish(@CurrentUser() user: AuthUser, @IdParam() id: string): Promise<SessionResponseDto> {
    return new SessionResponseDto(await this.sessionsService.finish(user, id));
  }
}
