import { BadRequestException, Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Clock } from '../../common/clock/clock.js';
import { UserRole } from '../../common/types/user-role.js';
import type { Mailer } from '../mail/mailer.js';
import type { User } from '../users/entities/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import type { PasswordHasher } from './password-hasher.js';
import type { PasswordResetRepository } from './password-reset.repository.js';
import {
  hashResetToken,
  INVALID_RESET_LINK_MESSAGE,
  PasswordResetService,
  RESET_EMAIL_INTERVAL_MS,
} from './password-reset.service.js';

const NOW = new Date('2026-12-02T12:00:05.750Z');
const WEB_URL = 'http://localhost:3000';
const TOKEN = 'A'.repeat(43);

describe('PasswordResetService', () => {
  const fields = {
    id: 'u1',
    name: 'Ana',
    email: 'ana@gymflow.dev',
    role: UserRole.Student,
    isActive: true,
  };
  // Entidades parciais: o service só lê os campos acima.
  const activeUser = fields as User;
  const inactiveUser = { ...fields, isActive: false } as User;

  const usersService = {
    findByEmailWithPassword: vi.fn<UsersService['findByEmailWithPassword']>(),
  };
  const repository = {
    findLastIssuedAt: vi.fn<PasswordResetRepository['findLastIssuedAt']>(),
    replaceForUser: vi.fn<PasswordResetRepository['replaceForUser']>(),
    redeem: vi.fn<PasswordResetRepository['redeem']>(),
  };
  const passwordHasher = {
    hash: vi.fn<PasswordHasher['hash']>(),
    compare: vi.fn<PasswordHasher['compare']>(),
  };
  const mailer = { send: vi.fn<Mailer['send']>() };
  const clock = { now: vi.fn<Clock['now']>(), today: vi.fn<Clock['today']>() };
  const config = { getOrThrow: vi.fn<(key: string) => string>() };

  // Os mocks cobrem só os métodos que o service chama.
  function createService(): PasswordResetService {
    return new PasswordResetService(
      usersService as unknown as UsersService,
      repository as unknown as PasswordResetRepository,
      passwordHasher,
      mailer,
      clock,
      config as unknown as ConfigService,
    );
  }

  beforeEach(() => {
    vi.resetAllMocks();
    clock.now.mockReturnValue(NOW);
    config.getOrThrow.mockReturnValue(WEB_URL);
    repository.findLastIssuedAt.mockResolvedValue(null);
    mailer.send.mockResolvedValue();
  });

  describe('requestReset', () => {
    it('cria um token novo (só o hash no banco) e envia o link por e-mail', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(activeUser);

      await createService().requestReset('ANA@gymflow.dev');

      expect(usersService.findByEmailWithPassword).toHaveBeenCalledWith('ana@gymflow.dev');
      const [saved] = repository.replaceForUser.mock.calls[0] ?? [];
      const [message] = mailer.send.mock.calls[0] ?? [];
      const token = /token=([A-Za-z0-9_-]+)/.exec(message?.text ?? '')?.[1] ?? '';
      expect(token).toHaveLength(43);
      expect(saved).toEqual({
        userId: 'u1',
        tokenHash: hashResetToken(token),
        expiresAt: new Date(NOW.getTime() + 30 * 60_000),
      });
      expect(saved?.tokenHash).toMatch(/^[0-9a-f]{64}$/);
      expect(message?.to).toBe('ana@gymflow.dev');
      expect(message?.text).toContain(`${WEB_URL}/redefinir-senha?token=${token}`);
      expect(message?.html).toContain(`${WEB_URL}/redefinir-senha?token=${token}`);
    });

    it('gera um token diferente a cada pedido', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(activeUser);
      const service = createService();

      await service.requestReset('ana@gymflow.dev');
      await service.requestReset('ana@gymflow.dev');

      const [first, second] = repository.replaceForUser.mock.calls.map(
        ([token]) => token.tokenHash,
      );
      expect(first).not.toBe(second);
    });

    it('não faz nada quando o e-mail não está cadastrado', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(null);

      await expect(createService().requestReset('ninguem@gymflow.dev')).resolves.toBeUndefined();
      expect(repository.replaceForUser).not.toHaveBeenCalled();
      expect(mailer.send).not.toHaveBeenCalled();
    });

    it('não envia para conta inativa', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(inactiveUser);

      await createService().requestReset('ana@gymflow.dev');

      expect(repository.replaceForUser).not.toHaveBeenCalled();
      expect(mailer.send).not.toHaveBeenCalled();
    });

    it('ignora o pedido feito antes de 60 s do envio anterior', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(activeUser);
      repository.findLastIssuedAt.mockResolvedValue(
        new Date(NOW.getTime() - RESET_EMAIL_INTERVAL_MS + 1),
      );

      await createService().requestReset('ana@gymflow.dev');

      expect(repository.findLastIssuedAt).toHaveBeenCalledWith('u1');
      expect(repository.replaceForUser).not.toHaveBeenCalled();
      expect(mailer.send).not.toHaveBeenCalled();
    });

    it('envia de novo quando já passaram 60 s', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(activeUser);
      repository.findLastIssuedAt.mockResolvedValue(
        new Date(NOW.getTime() - RESET_EMAIL_INTERVAL_MS),
      );

      await createService().requestReset('ana@gymflow.dev');

      expect(repository.replaceForUser).toHaveBeenCalledTimes(1);
      expect(mailer.send).toHaveBeenCalledTimes(1);
    });

    it('registra a falha do envio no log sem propagá-la a quem pediu', async () => {
      const logError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      usersService.findByEmailWithPassword.mockResolvedValue(activeUser);
      const failure = new Error('SMTP fora do ar');
      mailer.send.mockRejectedValue(failure);

      await expect(createService().requestReset('ana@gymflow.dev')).resolves.toBeUndefined();
      expect(logError).toHaveBeenCalledWith(expect.stringContaining('u1'), failure);
      logError.mockRestore();
    });
  });

  describe('resetPassword', () => {
    beforeEach(() => {
      passwordHasher.hash.mockResolvedValue('novo-hash');
    });

    it('troca a senha pelo hash do token e corta as sessões no segundo atual', async () => {
      repository.redeem.mockResolvedValue(true);

      await createService().resetPassword(TOKEN, 'senha-nova-123');

      expect(passwordHasher.hash).toHaveBeenCalledWith('senha-nova-123');
      expect(repository.redeem).toHaveBeenCalledWith({
        tokenHash: hashResetToken(TOKEN),
        passwordHash: 'novo-hash',
        now: NOW,
        sessionsValidAfter: new Date('2026-12-02T12:00:05.000Z'),
      });
    });

    // O repositório só consome token não usado, não vencido e de conta ativa (UPDATE condicional).
    it('lança 400 quando o token é inválido, expirado, já usado ou de conta inativa', async () => {
      repository.redeem.mockResolvedValue(false);

      await expect(createService().resetPassword(TOKEN, 'senha-nova-123')).rejects.toThrow(
        new BadRequestException(INVALID_RESET_LINK_MESSAGE),
      );
    });
  });
});
