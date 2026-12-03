import { describe, expect, it } from 'vitest';
import { avatarFileSchema } from './avatar-file-schema';

const MEGABYTE = 1024 * 1024;

function fileOf(type: string, bytes: number): File {
  return new File([new Uint8Array(bytes)], 'foto', { type });
}

function errorOf(file: File): string | undefined {
  return avatarFileSchema.safeParse(file).error?.issues[0]?.message;
}

describe('avatarFileSchema', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('aceita %s até 2 MB', (type) => {
    expect(avatarFileSchema.safeParse(fileOf(type, 2 * MEGABYTE)).success).toBe(true);
  });

  it('recusa outro formato', () => {
    expect(errorOf(fileOf('image/gif', 10))).toBe('Formato não suportado. Use JPG, PNG ou WebP');
  });

  it('recusa acima de 2 MB', () => {
    expect(errorOf(fileOf('image/png', 2 * MEGABYTE + 1))).toBe('A imagem deve ter no máximo 2 MB');
  });
});
