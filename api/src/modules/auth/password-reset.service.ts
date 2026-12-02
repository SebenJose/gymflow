import { createHash, randomBytes } from 'node:crypto';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Clock } from '../../common/clock/clock.js';
import { Mailer } from '../mail/mailer.js';
import { normalizeEmail } from '../users/normalize-email.js';
import { UsersService } from '../users/users.service.js';
import { PasswordHasher } from './password-hasher.js';
import { passwordResetEmail } from './password-reset-email.js';
import { PasswordResetRepository } from './password-reset.repository.js';
import { sessionsCutoffAt } from './session-validity.js';

export const INVALID_RESET_LINK_MESSAGE = 'Link inválido ou expirado. Solicite um novo';
export const RESET_TOKEN_BYTES = 32;
export const RESET_TOKEN_TTL_MINUTES = 30;
/** Intervalo mínimo entre dois e-mails de redefinição para o mesmo usuário. */
export const RESET_EMAIL_INTERVAL_MS = 60_000;
const MS_PER_MINUTE = 60_000;

/** Hash guardado no banco: SHA-256 em hexadecimal (64 caracteres). */
export function hashResetToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);
  private readonly webUrl: string;

  constructor(
    private readonly usersService: UsersService,
    private readonly passwordResetRepository: PasswordResetRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly mailer: Mailer,
    private readonly clock: Clock,
    config: ConfigService,
  ) {
    this.webUrl = config.getOrThrow<string>('WEB_URL');
  }

  /**
   * Envia o link de redefinição a uma conta ativa. Nunca falha para quem pede: e-mail
   * inexistente, conta inativa, pedido repetido em menos de 60 s e erro no SMTP terminam
   * igual, para a resposta não revelar quais e-mails estão cadastrados.
   */
  async requestReset(email: string): Promise<void> {
    const user = await this.usersService.findByEmailWithPassword(normalizeEmail(email));
    if (user === null || !user.isActive) {
      return;
    }
    const now = this.clock.now();
    const lastIssuedAt = await this.passwordResetRepository.findLastIssuedAt(user.id);
    if (lastIssuedAt !== null && now.getTime() - lastIssuedAt.getTime() < RESET_EMAIL_INTERVAL_MS) {
      return;
    }

    const token = randomBytes(RESET_TOKEN_BYTES).toString('base64url');
    await this.passwordResetRepository.replaceForUser({
      userId: user.id,
      tokenHash: hashResetToken(token),
      expiresAt: new Date(now.getTime() + RESET_TOKEN_TTL_MINUTES * MS_PER_MINUTE),
    });
    const message = passwordResetEmail({
      to: user.email,
      name: user.name,
      webUrl: this.webUrl,
      token,
      validMinutes: RESET_TOKEN_TTL_MINUTES,
    });
    try {
      await this.mailer.send(message);
    } catch (error) {
      // O usuário pode pedir de novo depois do intervalo; o erro fica no log para a equipe.
      this.logger.error(
        `Falha ao enviar o e-mail de redefinição de senha (usuário ${user.id})`,
        error,
      );
    }
  }

  /**
   * Troca a senha com um token válido, consumindo-o, e derruba as sessões abertas antes disso.
   * Token desconhecido, vencido, já usado ou de conta inativa respondem igual (400).
   */
  async resetPassword(token: string, password: string): Promise<void> {
    const now = this.clock.now();
    const changed = await this.passwordResetRepository.redeem({
      tokenHash: hashResetToken(token),
      passwordHash: await this.passwordHasher.hash(password),
      now,
      sessionsValidAfter: sessionsCutoffAt(now),
    });
    if (!changed) {
      throw new BadRequestException(INVALID_RESET_LINK_MESSAGE);
    }
  }
}
