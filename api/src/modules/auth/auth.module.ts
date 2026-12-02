import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { MailModule } from '../mail/mail.module.js';
import { UsersModule } from '../users/users.module.js';
import { ActiveUserGuard } from './active-user.guard.js';
import { AUTH_THROTTLER_OPTIONS } from './auth-throttle.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { PasswordResetToken } from './entities/password-reset-token.entity.js';
import { parseExpiresIn } from './jwt-expires-in.js';
import { PasswordResetRepository } from './password-reset.repository.js';
import { PasswordResetService } from './password-reset.service.js';
import { SessionCookie } from './session-cookie.js';

@Module({
  imports: [
    UsersModule,
    MailModule,
    ClockModule,
    TypeOrmModule.forFeature([PasswordResetToken]),
    // Só registra opções e armazenamento; o guard é aplicado apenas no AuthController.
    ThrottlerModule.forRoot(AUTH_THROTTLER_OPTIONS),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: parseExpiresIn(config.getOrThrow<string>('JWT_EXPIRES_IN')) },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionCookie,
    PasswordResetService,
    PasswordResetRepository,
    // A ordem importa: o JWT identifica o usuário, o ActiveUserGuard confere no banco que ele
    // segue ativo (e com qual papel) e só então o RolesGuard checa o papel.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: ActiveUserGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
