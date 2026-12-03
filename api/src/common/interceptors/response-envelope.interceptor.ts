import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';
import type { ApiSuccessResponse } from '../types/api-response.type.js';

/**
 * Envolve toda resposta de sucesso no formato padronizado `{ success, data }`. Arquivos
 * (`StreamableFile`, ex.: foto de perfil) passam sem envelope.
 */
@Injectable()
export class ResponseEnvelopeInterceptor<T> implements NestInterceptor<
  T,
  ApiSuccessResponse<T | null> | StreamableFile
> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T | null> | StreamableFile> {
    return next
      .handle()
      .pipe(
        map((data) =>
          data instanceof StreamableFile ? data : { success: true, data: data ?? null },
        ),
      );
  }
}
