import {
  BadRequestException,
  type CallHandler,
  type ExecutionContext,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Observable } from 'rxjs';
import { AVATAR_FIELD, AVATAR_MAX_BYTES, AVATAR_MESSAGES } from './avatar-image.js';

// Em memória (sem `dest`): a imagem vai direto para o banco. O limite corta o upload no meio,
// antes de o arquivo inteiro ocupar memória.
const MulterAvatarInterceptor = FileInterceptor(AVATAR_FIELD, {
  limits: { fileSize: AVATAR_MAX_BYTES, files: 1 },
});

/** Upload da foto com as mensagens em português no lugar das do multer. */
@Injectable()
export class AvatarUploadInterceptor extends MulterAvatarInterceptor {
  override async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<unknown>> {
    try {
      return await super.intercept(context, next);
    } catch (error: unknown) {
      if (error instanceof PayloadTooLargeException) {
        throw new PayloadTooLargeException(AVATAR_MESSAGES.tooLarge);
      }
      // Campo com outro nome, mais de um arquivo ou corpo que não é multipart.
      if (error instanceof BadRequestException) {
        throw new BadRequestException(AVATAR_MESSAGES.missingFile);
      }
      throw error;
    }
  }
}
