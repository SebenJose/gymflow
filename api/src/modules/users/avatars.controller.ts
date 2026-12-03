import {
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Put,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { AvatarUploadInterceptor } from './avatar-upload.interceptor.js';
import { AvatarsService } from './avatars.service.js';
import { PrivateUserResponseDto } from './dto/user-response.dto.js';

/** A URL é versionada (`?v=`), então a imagem pode ficar alguns minutos em cache. */
const AVATAR_CACHE_CONTROL = 'private, max-age=300';

@Controller('users')
export class AvatarsController {
  constructor(private readonly avatarsService: AvatarsService) {}

  @Put('me/avatar')
  @UseInterceptors(AvatarUploadInterceptor)
  async replaceMine(
    @CurrentUser() user: AuthUser,
    // O arquivo do multer chega sem tipo; o service o estreita.
    @UploadedFile() file: unknown,
  ): Promise<PrivateUserResponseDto> {
    return new PrivateUserResponseDto(await this.avatarsService.replace(user.id, file));
  }

  // Declarada antes de `DELETE /users/:id/avatar` para que "me" não seja lido como id.
  @Delete('me/avatar')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeMine(@CurrentUser() user: AuthUser): Promise<void> {
    return this.avatarsService.remove(user.id, true);
  }

  @Delete(':id/avatar')
  @Roles([UserRole.Admin])
  @HttpCode(HttpStatus.NO_CONTENT)
  removeOf(@IdParam() id: string): Promise<void> {
    return this.avatarsService.remove(id, false);
  }

  @Get(':id/avatar')
  @Header('Cache-Control', AVATAR_CACHE_CONTROL)
  @Header('X-Content-Type-Options', 'nosniff')
  async findImage(@IdParam() id: string): Promise<StreamableFile> {
    const { content, mimeType } = await this.avatarsService.findImage(id);
    return new StreamableFile(content, { type: mimeType, length: content.length });
  }
}
