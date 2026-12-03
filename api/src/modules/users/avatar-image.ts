/** Formatos aceitos na foto de perfil, conferidos pelo conteúdo, não pelo que o navegador declara. */
export const AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AvatarMimeType = (typeof AVATAR_MIME_TYPES)[number];

/** 2 MB: a foto aparece pequena (avatar), não precisa de mais. */
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_FIELD = 'file';

export const AVATAR_MESSAGES = {
  missingFile: 'Envie uma imagem no campo file',
  tooLarge: 'A imagem deve ter no máximo 2 MB',
  unsupported: 'Formato não suportado. Use JPG, PNG ou WebP',
  notFound: 'Foto não encontrada',
  noOwnAvatar: 'Você não tem foto de perfil',
} as const;

export type AvatarImage = { content: Buffer; mimeType: AvatarMimeType };

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
// WebP: "RIFF", 4 bytes de tamanho, "WEBP".
const RIFF = 'RIFF';
const WEBP = 'WEBP';
const WEBP_TAG_OFFSET = 8;

function startsWith(content: Buffer, signature: readonly number[]): boolean {
  return signature.every((byte, index) => content[index] === byte);
}

/** Tipo da imagem pelos primeiros bytes; `null` se não for JPG, PNG nem WebP. */
export function detectAvatarMimeType(content: Buffer): AvatarMimeType | null {
  if (startsWith(content, JPEG_SIGNATURE)) return 'image/jpeg';
  if (startsWith(content, PNG_SIGNATURE)) return 'image/png';
  const isWebp =
    content.toString('latin1', 0, RIFF.length) === RIFF &&
    content.toString('latin1', WEBP_TAG_OFFSET, WEBP_TAG_OFFSET + WEBP.length) === WEBP;
  return isWebp ? 'image/webp' : null;
}

/** Arquivo do multer em memória, sem depender de `@types/multer`. */
export type UploadedImageFile = { buffer: Buffer; size: number };

export function isUploadedImageFile(value: unknown): value is UploadedImageFile {
  return (
    typeof value === 'object' &&
    value !== null &&
    'buffer' in value &&
    Buffer.isBuffer(value.buffer) &&
    'size' in value &&
    typeof value.size === 'number'
  );
}
