import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import { SESSION_COOKIE_NAME, sessionCookieOptions } from '../../common/http/session-cookie.js';
import { expiresInToMs } from './jwt-expires-in.js';

/** Grava e apaga o cookie de sessão na resposta HTTP; a regra de quem loga fica no AuthService. */
@Injectable()
export class SessionCookie {
  private readonly options: CookieOptions;
  private readonly maxAgeMs: number;

  constructor(config: ConfigService) {
    this.options = sessionCookieOptions(config.get<string>('NODE_ENV') === 'production');
    // O cookie expira junto com o token, para o navegador não guardar um JWT já vencido.
    this.maxAgeMs = expiresInToMs(config.getOrThrow<string>('JWT_EXPIRES_IN'));
  }

  set(response: Response, accessToken: string): void {
    response.cookie(SESSION_COOKIE_NAME, accessToken, { ...this.options, maxAge: this.maxAgeMs });
  }

  clear(response: Response): void {
    response.clearCookie(SESSION_COOKIE_NAME, this.options);
  }
}
