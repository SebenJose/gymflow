import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { JwtPayload } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import type { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { PasswordHasher } from './password-hasher.js';

const INVALID_CREDENTIALS_MESSAGE = 'E-mail ou senha inválidos';
// Senha só usada para gerar o hash fictício; nenhum usuário a possui.
const DUMMY_PASSWORD = 'gymflow-dummy-password';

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
  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const user = await this.usersService.create({
      name: dto.name.trim(),
      email: normalizeEmail(dto.email),
      passwordHash: await this.passwordHasher.hash(dto.password),
      role: UserRole.Student,
    });
    return this.buildResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.usersService.findByEmailWithPassword(normalizeEmail(dto.email));
    // Sem usuário, compara com um hash fictício do mesmo custo: o tempo de resposta não
    // revela quais e-mails estão cadastrados.
    const passwordHash = user?.passwordHash ?? (await this.getDummyHash());
    const isValid = await this.passwordHasher.compare(dto.password, passwordHash);
    if (user === null || !isValid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }
    return this.buildResponse(user);
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= this.passwordHasher.hash(DUMMY_PASSWORD);
    return this.dummyHash;
  }

  private async buildResponse(user: User): Promise<AuthResponseDto> {
    const payload: JwtPayload = { sub: user.id, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload);
    return new AuthResponseDto(accessToken, new UserResponseDto(user));
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
