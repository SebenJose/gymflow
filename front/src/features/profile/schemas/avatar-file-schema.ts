import { z } from 'zod';

// Os mesmos limites da API (avatar-image.ts): o aviso sai antes do envio, sem gastar o upload.
export const AVATAR_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const AVATAR_MAX_MEGABYTES = 2;
const AVATAR_MAX_BYTES = AVATAR_MAX_MEGABYTES * 1024 * 1024;
const ACCEPTED_TYPES: ReadonlySet<string> = new Set(AVATAR_FILE_TYPES);

export const avatarFileSchema = z
  .instanceof(File)
  .refine((file) => ACCEPTED_TYPES.has(file.type), 'Formato não suportado. Use JPG, PNG ou WebP')
  .refine(
    (file) => file.size <= AVATAR_MAX_BYTES,
    `A imagem deve ter no máximo ${AVATAR_MAX_MEGABYTES} MB`,
  );
