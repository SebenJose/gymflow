import { Controller, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { NotificationListResponseDto } from './dto/notification-response.dto.js';
import { NotificationsService } from './notifications.service.js';

/** Sino do cabeçalho: qualquer usuário logado vê e marca só as próprias notificações. */
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async list(@CurrentUser() user: AuthUser): Promise<NotificationListResponseDto> {
    return new NotificationListResponseDto(await this.notificationsService.list(user));
  }

  @Patch(':id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  markRead(@CurrentUser() user: AuthUser, @IdParam() id: string): Promise<void> {
    return this.notificationsService.markRead(user, id);
  }

  @Post('read-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  markAllRead(@CurrentUser() user: AuthUser): Promise<void> {
    return this.notificationsService.markAllRead(user);
  }
}
