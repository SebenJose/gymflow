import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { JwtPayload } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import type { User } from '../users/entities/user.entity.js';
import { normalizeEmail } from '../users/normalize-email.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { PasswordHasher } from './password-hasher.js';

const INVALID_CREDENTIALS_MESSAGE = 'E-mail ou senha inválidos';
export const INACTIVE_ACCOUNT_MESSAGE = 'Conta desativada. Procure a administração da academia';
// Senha só usada para gerar o hash fictício; nenhum usuário a possui.
const DUMMY_PASSWORD = 'gymflow-dummy-password';

/** Token assinado e usuário da sessão aberta; o controller grava o token no cookie. */
export type AuthSession = {
  accessToken: string;
  user: UserResponseDto;
};

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyHash: Promise<string> | undefined;

  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly jwtService: JwtService,
  ) {}

  /** Gera o hash fictício na subida, para o primeiro login com e-mail inexistente não pagar por ele. */
  async onModuleInit(): Promise<void> {
    await this.getDummyHash();
  }

  /** O cadastro público cria sempre um aluno; instrutores e admins vêm do seed ou do admin. */
  async register(dto: RegisterDto): Promise<AuthSession> {
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
      role: UserRole.Student,
    });
    return this.openSession(user);
  }

  async login(dto: LoginDto): Promise<AuthSession> {
    const user = await this.usersService.findByEmailWithPassword(normalizeEmail(dto.email));
    // Sem usuário, compara com um hash fictício do mesmo custo: o tempo de resposta não
    // revela quais e-mails estão cadastrados.
    const passwordHash = user?.passwordHash ?? (await this.getDummyHash());
    const isValid = await this.passwordHasher.compare(dto.password, passwordHash);
    if (user === null || !isValid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }
    // Só depois de a senha conferir, para não revelar a quem não a sabe que a conta existe.
    if (!user.isActive) {
      throw new UnauthorizedException(INACTIVE_ACCOUNT_MESSAGE);
    }
    return this.openSession(user);
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= this.passwordHasher.hash(DUMMY_PASSWORD);
    return this.dummyHash;
  }

  private async openSession(user: User): Promise<AuthSession> {
    const payload: JwtPayload = { sub: user.id, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload);
    return { accessToken, user: new UserResponseDto(user) };
  }
}
