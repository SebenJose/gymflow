import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { BcryptPasswordHasher, PasswordHasher } from '../auth/password-hasher.js';
import { AvatarsController } from './avatars.controller.js';
import { AvatarsRepository } from './avatars.repository.js';
import { AvatarsService } from './avatars.service.js';
import { UserAvatar } from './entities/user-avatar.entity.js';
import { User } from './entities/user.entity.js';
import { UsersController } from './users.controller.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserAvatar]), ClockModule],
  controllers: [UsersController, AvatarsController],
  // O hash de senha é provido aqui porque é o UsersService que cria contas (cadastro público
  // e cadastro pelo admin); o AuthModule o recebe pelo export para conferir o login.
  providers: [
    UsersService,
    UsersRepository,
    AvatarsService,
    AvatarsRepository,
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
  ],
  exports: [UsersService, PasswordHasher],
})
export class UsersModule {}
