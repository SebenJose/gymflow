import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import {
  type NewPasswordResetToken,
  PasswordResetToken,
} from './entities/password-reset-token.entity.js';

/** Dados para trocar a senha com um token: o token só é consumido se a senha for gravada. */
export type PasswordResetRedemption = {
  tokenHash: string;
  passwordHash: string;
  now: Date;
  sessionsValidAfter: Date;
};

@Injectable()
export class PasswordResetRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** Quando foi emitido o último token do usuário, para o intervalo mínimo entre envios. */
  async findLastIssuedAt(userId: string): Promise<Date | null> {
    const latest = await this.dataSource.getRepository(PasswordResetToken).findOne({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return latest?.createdAt ?? null;
  }

  /** Grava o token novo e apaga os anteriores do usuário na mesma transação. */
  async replaceForUser(token: NewPasswordResetToken): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.delete(PasswordResetToken, { userId: token.userId });
      await manager.insert(PasswordResetToken, token);
    });
  }

  /**
   * Consome o token e grava a senha nova na mesma transação. O UPDATE condicional só marca o
   * token se ele ainda não foi usado, não venceu e a conta está ativa; o Postgres serializa
   * UPDATEs da mesma linha, então dois resgates simultâneos nunca passam juntos. Retorna se a
   * senha foi trocada.
   */
  redeem({
    tokenHash,
    passwordHash,
    now,
    sessionsValidAfter,
  }: PasswordResetRedemption): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const result = await manager
        .createQueryBuilder()
        .update(PasswordResetToken)
        .set({ usedAt: now })
        .where('token_hash = :tokenHash AND used_at IS NULL AND expires_at > :now', {
          tokenHash,
          now,
        })
        .andWhere('user_id IN (SELECT id FROM users WHERE is_active)')
        .returning('user_id')
        .execute();
      const userId = userIdOf(result.raw);
      if (userId === undefined) {
        return false;
      }
      await manager.update(User, { id: userId }, { passwordHash, sessionsValidAfter });
      return true;
    });
  }
}

/** Lê o `user_id` da primeira linha do RETURNING (o TypeORM tipa `raw` como `any`). */
function userIdOf(raw: unknown): string | undefined {
  const first: unknown = Array.isArray(raw) ? raw[0] : undefined;
  if (typeof first === 'object' && first !== null && 'user_id' in first) {
    const { user_id: userId } = first;
    return typeof userId === 'string' ? userId : undefined;
  }
  return undefined;
}
