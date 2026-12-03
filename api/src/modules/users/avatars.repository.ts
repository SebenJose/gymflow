import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import type { DataSource } from 'typeorm';
import type { AvatarImage } from './avatar-image.js';
import { UserAvatar } from './entities/user-avatar.entity.js';
import { User } from './entities/user.entity.js';

@Injectable()
export class AvatarsRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  findImage(userId: string): Promise<UserAvatar | null> {
    return this.dataSource.getRepository(UserAvatar).findOneBy({ userId });
  }

  /** Grava (ou troca) a foto e marca o usuário na mesma transação. */
  async save(userId: string, image: AvatarImage, updatedAt: Date): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.upsert(UserAvatar, { userId, ...image }, ['userId']);
      await manager.update(User, { id: userId }, { avatarUpdatedAt: updatedAt });
    });
  }

  /** Remove a foto; devolve se havia uma. */
  remove(userId: string): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const { affected } = await manager.delete(UserAvatar, { userId });
      if (affected === 0) return false;
      await manager.update(User, { id: userId }, { avatarUpdatedAt: null });
      return true;
    });
  }
}
