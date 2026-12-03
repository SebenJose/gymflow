import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import {
  AVATAR_MAX_BYTES,
  AVATAR_MESSAGES,
  type AvatarImage,
  detectAvatarMimeType,
  isUploadedImageFile,
} from './avatar-image.js';
import { AvatarsRepository } from './avatars.repository.js';
import type { User } from './entities/user.entity.js';
import { UsersService } from './users.service.js';

@Injectable()
export class AvatarsService {
  constructor(
    private readonly avatarsRepository: AvatarsRepository,
    private readonly usersService: UsersService,
    private readonly clock: Clock,
  ) {}

  /** Grava a foto do próprio usuário e devolve o usuário já com a URL nova. */
  async replace(userId: string, file: unknown): Promise<User> {
    if (!isUploadedImageFile(file)) throw new BadRequestException(AVATAR_MESSAGES.missingFile);
    // O multer já limita o tamanho; a conferência aqui protege o service de qualquer chamador.
    if (file.size > AVATAR_MAX_BYTES) throw new PayloadTooLargeException(AVATAR_MESSAGES.tooLarge);
    const mimeType = detectAvatarMimeType(file.buffer);
    if (mimeType === null) throw new UnsupportedMediaTypeException(AVATAR_MESSAGES.unsupported);
    await this.avatarsRepository.save(userId, { content: file.buffer, mimeType }, this.clock.now());
    return this.usersService.findById(userId);
  }

  async findImage(userId: string): Promise<AvatarImage> {
    const avatar = await this.avatarsRepository.findImage(userId);
    if (avatar === null) throw new NotFoundException(AVATAR_MESSAGES.notFound);
    return { content: avatar.content, mimeType: avatar.mimeType };
  }

  /** `isOwn` só muda a mensagem do 404: "você não tem" para o próprio usuário. */
  async remove(userId: string, isOwn: boolean): Promise<void> {
    if (await this.avatarsRepository.remove(userId)) return;
    throw new NotFoundException(isOwn ? AVATAR_MESSAGES.noOwnAvatar : AVATAR_MESSAGES.notFound);
  }
}
