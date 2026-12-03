import { detectAvatarMimeType, isUploadedImageFile } from './avatar-image.js';

const bytes = (...values: number[]): Buffer => Buffer.from(values);

describe('detectAvatarMimeType', () => {
  it('reconhece JPG, PNG e WebP pelos primeiros bytes', () => {
    expect(detectAvatarMimeType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg');
    expect(detectAvatarMimeType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0))).toBe(
      'image/png',
    );
    expect(
      detectAvatarMimeType(Buffer.from('RIFF\u0000\u0000\u0000\u0000WEBPVP8 ', 'latin1')),
    ).toBe('image/webp');
  });

  it('recusa outros formatos e arquivos vazios ou curtos', () => {
    expect(detectAvatarMimeType(Buffer.from('GIF89a'))).toBeNull();
    expect(
      detectAvatarMimeType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')),
    ).toBeNull();
    expect(
      detectAvatarMimeType(Buffer.from('RIFF\u0000\u0000\u0000\u0000WAVE', 'latin1')),
    ).toBeNull();
    expect(detectAvatarMimeType(Buffer.alloc(0))).toBeNull();
    expect(detectAvatarMimeType(bytes(0xff, 0xd8))).toBeNull();
  });
});

describe('isUploadedImageFile', () => {
  it('aceita só objetos com buffer e size', () => {
    expect(isUploadedImageFile({ buffer: Buffer.from('x'), size: 1 })).toBe(true);
    expect(isUploadedImageFile({ buffer: 'x', size: 1 })).toBe(false);
    expect(isUploadedImageFile(undefined)).toBe(false);
  });
});
