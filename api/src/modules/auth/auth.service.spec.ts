import { UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import { UserRole } from '../../common/types/user-role.js';
import type { User } from '../users/entities/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import { AuthService, INACTIVE_ACCOUNT_MESSAGE } from './auth.service.js';
import type { PasswordHasher } from './password-hasher.js';

describe('AuthService', () => {
  const storedFields = {
    id: 'u1',
    name: 'Ana',
    email: 'ana@gymflow.dev',
    passwordHash: 'hashed-password',
    role: UserRole.Student,
    isActive: true,
    createdAt: new Date('2026-01-01'),
    avatarUpdatedAt: null,
  };
  // Entidade parcial: o AuthService só lê os campos acima.
  const storedUser = storedFields as User;
  const inactiveUser = { ...storedFields, isActive: false } as User;

  const usersService = {
    create: vi.fn<UsersService['create']>(),
    findByEmailWithPassword: vi.fn<UsersService['findByEmailWithPassword']>(),
  };
  const passwordHasher = {
    hash: vi.fn<PasswordHasher['hash']>(),
    compare: vi.fn<PasswordHasher['compare']>(),
  };
  const jwtService = { signAsync: vi.fn<(payload: object) => Promise<string>>() };

  // Os mocks cobrem só os métodos que o AuthService chama.
  function createService(): AuthService {
    return new AuthService(
      usersService as unknown as UsersService,
      passwordHasher,
      jwtService as unknown as JwtService,
    );
  }
  const service = createService();

  beforeEach(() => {
    vi.resetAllMocks();
    jwtService.signAsync.mockResolvedValue('signed-token');
  });

  describe('register', () => {
    it('cria sempre um aluno, delegando nome, e-mail e senha ao UsersService', async () => {
      usersService.create.mockResolvedValue(storedUser);
      const dto = { name: 'Ana', email: 'ana@gymflow.dev', password: 'senha-forte' };

      const result = await service.register(dto);

      expect(usersService.create).toHaveBeenCalledWith({ ...dto, role: UserRole.Student });
      expect(jwtService.signAsync).toHaveBeenCalledWith({ sub: 'u1', role: UserRole.Student });
      expect(result.accessToken).toBe('signed-token');
      expect(result.user).toMatchObject({ id: 'u1', email: 'ana@gymflow.dev' });
      expect(result.user).not.toHaveProperty('passwordHash');
    });
  });

  describe('login', () => {
    it('retorna token quando e-mail e senha conferem', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(storedUser);
      passwordHasher.compare.mockResolvedValue(true);

      const result = await service.login({ email: 'ANA@gymflow.dev', password: 'senha-forte' });

      expect(usersService.findByEmailWithPassword).toHaveBeenCalledWith('ana@gymflow.dev');
      expect(passwordHasher.compare).toHaveBeenCalledWith('senha-forte', 'hashed-password');
      expect(result.accessToken).toBe('signed-token');
    });

    it('lança 401 quando o e-mail não existe, comparando com o hash fictício', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(null);
      passwordHasher.hash.mockResolvedValue('dummy-hash');
      passwordHasher.compare.mockResolvedValue(true);
      const freshService = createService();

      await expect(
        freshService.login({ email: 'ninguem@gymflow.dev', password: 'qualquer' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(passwordHasher.compare).toHaveBeenCalledWith('qualquer', 'dummy-hash');
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('gera o hash fictício uma única vez, já na inicialização do módulo', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(null);
      passwordHasher.hash.mockResolvedValue('dummy-hash');
      passwordHasher.compare.mockResolvedValue(false);
      const freshService = createService();

      await freshService.onModuleInit();
      for (const password of ['a', 'b']) {
        await expect(
          freshService.login({ email: 'ninguem@gymflow.dev', password }),
        ).rejects.toBeInstanceOf(UnauthorizedException);
      }

      expect(passwordHasher.hash).toHaveBeenCalledTimes(1);
      expect(passwordHasher.compare).toHaveBeenCalledTimes(2);
    });

    it('lança 401 quando a senha está errada', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(storedUser);
      passwordHasher.compare.mockResolvedValue(false);

      await expect(
        service.login({ email: 'ana@gymflow.dev', password: 'errada' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('lança 401 com mensagem de conta desativada quando a senha confere', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(inactiveUser);
      passwordHasher.compare.mockResolvedValue(true);

      await expect(
        service.login({ email: 'ana@gymflow.dev', password: 'senha-forte' }),
      ).rejects.toThrow(new UnauthorizedException(INACTIVE_ACCOUNT_MESSAGE));
      expect(passwordHasher.compare).toHaveBeenCalledTimes(1);
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('não revela que a conta está desativada a quem erra a senha', async () => {
      usersService.findByEmailWithPassword.mockResolvedValue(inactiveUser);
      passwordHasher.compare.mockResolvedValue(false);

      await expect(service.login({ email: 'ana@gymflow.dev', password: 'errada' })).rejects.toThrow(
        new UnauthorizedException('E-mail ou senha inválidos'),
      );
    });
  });
});
