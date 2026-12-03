import {
  BadRequestException,
  NotFoundException,
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import type { Clock } from '../../common/clock/clock.js';
import { AVATAR_MAX_BYTES, AVATAR_MESSAGES } from './avatar-image.js';
import type { AvatarsRepository } from './avatars.repository.js';
import { AvatarsService } from './avatars.service.js';
import { UserAvatar } from './entities/user-avatar.entity.js';
import { User } from './entities/user.entity.js';
import type { UsersService } from './users.service.js';

const NOW = new Date('2026-12-03T12:00:00Z');
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

describe('AvatarsService', () => {
  const repository = {
    findImage: vi.fn<AvatarsRepository['findImage']>(),
    save: vi.fn<AvatarsRepository['save']>(),
    remove: vi.fn<AvatarsRepository['remove']>(),
  };
  const users = { findById: vi.fn<UsersService['findById']>() };
  const clock: Clock = { now: () => NOW, today: () => '2026-12-03' };
  // Os mocks cobrem só os métodos que o service chama.
  const service = new AvatarsService(
    repository as unknown as AvatarsRepository,
    users as unknown as UsersService,
    clock,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('grava a imagem com o tipo pelo conteúdo e devolve o usuário atualizado', async () => {
    const user = Object.assign(new User(), { id: 'u1', avatarUpdatedAt: NOW });
    users.findById.mockResolvedValue(user);

    await expect(service.replace('u1', { buffer: PNG, size: PNG.length })).resolves.toBe(user);
    expect(repository.save).toHaveBeenCalledWith(
      'u1',
      { content: PNG, mimeType: 'image/png' },
      NOW,
    );
  });

  it('400 sem arquivo, 413 acima de 2 MB e 415 fora de JPG, PNG e WebP', async () => {
    await expect(service.replace('u1', undefined)).rejects.toThrow(
      new BadRequestException(AVATAR_MESSAGES.missingFile),
    );
    await expect(
      service.replace('u1', { buffer: PNG, size: AVATAR_MAX_BYTES + 1 }),
    ).rejects.toThrow(new PayloadTooLargeException(AVATAR_MESSAGES.tooLarge));
    const gif = Buffer.from('GIF89a');
    await expect(service.replace('u1', { buffer: gif, size: gif.length })).rejects.toThrow(
      new UnsupportedMediaTypeException(AVATAR_MESSAGES.unsupported),
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('devolve a imagem ou 404', async () => {
    repository.findImage.mockResolvedValueOnce(
      Object.assign(new UserAvatar(), { userId: 'u1', content: PNG, mimeType: 'image/png' }),
    );
    await expect(service.findImage('u1')).resolves.toEqual({ content: PNG, mimeType: 'image/png' });

    repository.findImage.mockResolvedValueOnce(null);
    await expect(service.findImage('u1')).rejects.toThrow(
      new NotFoundException(AVATAR_MESSAGES.notFound),
    );
  });

  it('remove a foto; sem foto, 404 com a mensagem de quem pediu', async () => {
    repository.remove.mockResolvedValueOnce(true);
    await expect(service.remove('u1', true)).resolves.toBeUndefined();

    repository.remove.mockResolvedValue(false);
    await expect(service.remove('u1', true)).rejects.toThrow(AVATAR_MESSAGES.noOwnAvatar);
    await expect(service.remove('u2', false)).rejects.toThrow(AVATAR_MESSAGES.notFound);
  });
});
